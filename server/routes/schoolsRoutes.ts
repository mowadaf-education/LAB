import { Router, Request, Response } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth.ts';
import { ipApiLimiter, userGeminiLimiter } from '../middleware/rateLimit.ts';
import { getAdminFirestore } from '../lib/firebase-admin.ts';
import { isVaultInfraUnavailableError } from '../lib/userAiKeyVault.ts';

interface SchoolEntry {
  code: string;
  name: string;
}

interface CommuneEntry {
  name: string;
  cycles: Record<string, SchoolEntry[]>;
}

interface DirectorateEntry {
  name: string;
  communes: Record<string, CommuneEntry>;
}

type SchoolDatabase = Record<string, DirectorateEntry>;

function normalizeArabicLookup(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[ى]/g, 'ي')
    .replace(/[_\-–—/\\,.،؛:()[\]{}'"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

async function loadSchoolDb(): Promise<SchoolDatabase> {
  const { SCHOOL_DB } = await import('../data/schools.ts');
  return SCHOOL_DB as SchoolDatabase;
}

export function createSchoolsRouter(): Router {
  const router = Router();

  router.get('/api/schools/wilayas', ipApiLimiter, async (_req: Request, res: Response) => {
    try {
      const db = await loadSchoolDb();
      const list = Object.entries(db)
        .map(([id, data]) => {
          const wilayaNum = parseInt(id.slice(0, 2), 10) || 99;
          return {
            id,
            name: data.name,
            wilayaNum,
          };
        })
        .sort((a, b) => a.wilayaNum - b.wilayaNum || a.name.localeCompare(b.name, 'ar'));
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.json(list);
    } catch {
      return res.status(500).json({ error: 'Failed to load wilayas' });
    }
  });

  router.get('/api/schools/wilaya/:id', ipApiLimiter, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const db = await loadSchoolDb();
      const wilayaData = db[id];
      if (!wilayaData) {
        return res.status(404).json({ error: 'Wilaya not found' });
      }
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.json({ id, name: wilayaData.name, communes: wilayaData.communes });
    } catch {
      return res.status(500).json({ error: 'Failed to load wilaya details' });
    }
  });

  router.get('/api/schools/registered', requireAuth, ipApiLimiter, async (req: AuthRequest, res: Response) => {
    const rawPage = typeof req.query.page === 'string' ? Number.parseInt(req.query.page, 10) : 1;
    const rawLimit = typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : 25;
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 50) : 25;
    const wilaya = typeof req.query.wilaya === 'string' ? req.query.wilaya.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const normalizedQuery = normalizeArabicLookup(q);

    try {
      const db = getAdminFirestore();
      const baseRef = db.collection('registered_schools');
      const firestoreQuery = wilaya ? baseRef.where('wilaya', '==', wilaya) : baseRef;
      const snap = await firestoreQuery.limit(500).get();

      const matched = snap.docs
        .map((d) => {
          const data = d.data() as { name?: unknown; wilaya?: unknown; normalizedName?: unknown };
          const name = typeof data.name === 'string' ? data.name.trim() : '';
          const docWilaya = typeof data.wilaya === 'string' ? data.wilaya.trim() : '';
          const normName =
            typeof data.normalizedName === 'string' && data.normalizedName.trim()
              ? data.normalizedName.trim()
              : normalizeArabicLookup(name);
          return { id: d.id, name, wilaya: docWilaya, normName };
        })
        .filter((item) => {
          if (!item.name) return false;
          if (!normalizedQuery) return true;
          return (
            item.normName === normalizedQuery ||
            item.normName.includes(normalizedQuery) ||
            normalizeArabicLookup(item.name).includes(normalizedQuery)
          );
        })
        .sort((a, b) => a.name.localeCompare(b.name, 'ar'));

      const total = matched.length;
      const offset = (page - 1) * limit;
      const schools = matched.slice(offset, offset + limit).map(({ id, name, wilaya: w }) => ({
        id,
        name,
        wilaya: w,
      }));

      return res.status(200).json({
        schools,
        page,
        limit,
        total,
        hasMore: offset + schools.length < total,
      });
    } catch (error: unknown) {
      if (isVaultInfraUnavailableError(error)) {
        return res.status(200).json({
          schools: [],
          page,
          limit,
          total: 0,
          hasMore: false,
          unavailable: true,
        });
      }
      if (process.env.NODE_ENV !== 'production') console.error('schools/registered error:', error);
      return res.status(500).json({ error: 'Failed to load registered schools' });
    }
  });

  router.post('/api/schools/search', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const suggestion = req.body?.suggestion as
        | { name?: string; directorate?: string; commune?: string; cycle?: string }
        | undefined;
      if (!suggestion || typeof suggestion.name !== 'string' || !suggestion.name.trim()) {
        return res.status(400).json({ error: 'Missing suggestion name' });
      }

      const db = await loadSchoolDb();
      const normalizedSuggestion = suggestion.name.toLowerCase().trim();
      let bestMatch: { dirId: string; comId: string; cycle: string; schoolCode: string } | null = null;
      let maxScore = 0;

      for (const [dirId, dir] of Object.entries(db)) {
        const dirName = dir.name.toLowerCase();
        const dirHint = typeof suggestion.directorate === 'string' ? suggestion.directorate.toLowerCase() : '';
        const dirMatch = Boolean(dirHint && (dirName.includes(dirHint) || dirHint.includes(dirName)));

        for (const [comId, com] of Object.entries(dir.communes)) {
          const comName = com.name.toLowerCase();
          const comHint = typeof suggestion.commune === 'string' ? suggestion.commune.toLowerCase() : '';
          const comMatch = Boolean(comHint && (comName.includes(comHint) || comHint.includes(comName)));

          for (const [cycle, schools] of Object.entries(com.cycles)) {
            const cycleHint = typeof suggestion.cycle === 'string' ? suggestion.cycle.toLowerCase() : '';
            const cycleMatch = Boolean(
              cycleHint && (cycle.toLowerCase().includes(cycleHint) || cycleHint.includes(cycle.toLowerCase()))
            );

            for (const school of schools) {
              const normalizedSchool = school.name.toLowerCase().trim();
              let score = 0;

              if (normalizedSchool === normalizedSuggestion) score += 100;
              else if (
                normalizedSchool.includes(normalizedSuggestion) ||
                normalizedSuggestion.includes(normalizedSchool)
              ) {
                score += 50;
              }

              if (dirMatch) score += 20;
              if (comMatch) score += 20;
              if (cycleMatch) score += 10;

              if (score > maxScore) {
                maxScore = score;
                bestMatch = { dirId, comId, cycle, schoolCode: school.code };
              }
            }
          }
        }
      }

      return res.status(200).json({ bestMatch });
    } catch (error: unknown) {
      if (process.env.NODE_ENV !== 'production') console.error('schools/search error:', error);
      const message = error instanceof Error ? error.message : 'Failed to search schools';
      return res.status(500).json({ error: message });
    }
  });

  return router;
}
