import { Router, Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import { requireAuth, AuthRequest } from '../middleware/auth.ts';
import { ipApiLimiter, userGeminiLimiter } from '../middleware/rateLimit.ts';
import { resolveGeminiKeyForUser } from '../lib/userAiKeyVault.ts';
import { assertPublicDnsResolution } from '../lib/ssrfDns.ts';
import {
  WebImageSearchResult,
  dedupeAndRankWebImages,
  expandEquipmentWebSearchQueries,
  expandGlasswareWebSearchQueries,
  validateSafeExternalImageUrl,
} from '../../src/utils/webImageSearchUtils.ts';

const WEB_SEARCH_HEADERS = {
  'User-Agent': 'LabEducationDZ/1.0 (https://lab-education.dz; laboratory catalog image curation)',
  Accept: 'application/json',
};

async function searchWikimediaCommons(query: string): Promise<WebImageSearchResult[]> {
  try {
    const apiUrl = new URL('https://commons.wikimedia.org/w/api.php');
    apiUrl.searchParams.set('action', 'query');
    apiUrl.searchParams.set('generator', 'search');
    apiUrl.searchParams.set('gsrnamespace', '6');
    apiUrl.searchParams.set('gsrsearch', query);
    apiUrl.searchParams.set('gsrlimit', '12');
    apiUrl.searchParams.set('prop', 'imageinfo');
    apiUrl.searchParams.set('iiprop', 'url|mime|size|extmetadata');
    apiUrl.searchParams.set('iiurlwidth', '640');
    apiUrl.searchParams.set('format', 'json');

    const resp = await fetch(apiUrl.toString(), {
      headers: WEB_SEARCH_HEADERS,
      signal: AbortSignal.timeout(7000),
    });
    if (!resp.ok) return [];
    const data = (await resp.json().catch((): null => null)) as {
      query?: {
        pages?: Record<
          string,
          {
            pageid?: number;
            title?: string;
            imageinfo?: Array<{
              mime?: string;
              thumburl?: string;
              url?: string;
              descriptionurl?: string;
              thumbwidth?: number;
              width?: number;
              thumbheight?: number;
              height?: number;
              extmetadata?: { LicenseShortName?: { value?: string } };
            }>;
          }
        >;
      };
    } | null;
    const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
    const out: WebImageSearchResult[] = [];
    for (const page of pages) {
      const info = page?.imageinfo?.[0];
      if (!info) continue;
      const mime = String(info.mime || '');
      if (!/^image\/(jpeg|png|webp)$/i.test(mime)) continue;
      const fullUrl = String(info.thumburl || info.url || '');
      const thumbUrl = String(info.thumburl || info.url || '');
      if (!fullUrl) continue;
      const rawLicense = info.extmetadata?.LicenseShortName?.value || 'Wikimedia Commons';
      out.push({
        id: `commons_${page.pageid || out.length}`,
        title: String(page.title || query),
        thumbUrl,
        fullUrl,
        sourceName: 'Wikimedia Commons',
        sourcePageUrl: info.descriptionurl ? String(info.descriptionurl) : undefined,
        license: String(rawLicense).replace(/<[^>]+>/g, '').slice(0, 80),
        width: Number(info.thumbwidth || info.width) || undefined,
        height: Number(info.thumbheight || info.height) || undefined,
        mimeType: mime,
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function searchWikipediaPageImages(lang: 'en' | 'fr' | 'ar', query: string): Promise<WebImageSearchResult[]> {
  try {
    const apiUrl = new URL(`https://${lang}.wikipedia.org/w/api.php`);
    apiUrl.searchParams.set('action', 'query');
    apiUrl.searchParams.set('generator', 'search');
    apiUrl.searchParams.set('gsrsearch', query);
    apiUrl.searchParams.set('gsrlimit', '8');
    apiUrl.searchParams.set('prop', 'pageimages|info');
    apiUrl.searchParams.set('inprop', 'url');
    apiUrl.searchParams.set('piprop', 'thumbnail|original');
    apiUrl.searchParams.set('pithumbsize', '640');
    apiUrl.searchParams.set('format', 'json');

    const resp = await fetch(apiUrl.toString(), {
      headers: WEB_SEARCH_HEADERS,
      signal: AbortSignal.timeout(7000),
    });
    if (!resp.ok) return [];
    const data = (await resp.json().catch((): null => null)) as {
      query?: {
        pages?: Record<
          string,
          {
            pageid?: number;
            title?: string;
            fullurl?: string;
            thumbnail?: { source?: string; width?: number; height?: number };
            original?: { source?: string };
          }
        >;
      };
    } | null;
    const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
    const out: WebImageSearchResult[] = [];
    for (const page of pages) {
      const thumbSrc = page?.thumbnail?.source || page?.original?.source;
      if (!thumbSrc) continue;
      if (/\.svg(\?|$)/i.test(String(thumbSrc))) continue;
      out.push({
        id: `wp_${lang}_${page.pageid || out.length}`,
        title: String(page.title || query),
        thumbUrl: String(thumbSrc),
        fullUrl: String(page?.thumbnail?.source || page?.original?.source || thumbSrc),
        sourceName: 'Wikipedia',
        sourcePageUrl: page.fullurl ? String(page.fullurl) : undefined,
        license: 'Wikipedia / CC',
        width: Number(page?.thumbnail?.width) || undefined,
        height: Number(page?.thumbnail?.height) || undefined,
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function searchOpenverseImages(query: string): Promise<WebImageSearchResult[]> {
  try {
    const apiUrl = new URL('https://api.openverse.org/v1/images/');
    apiUrl.searchParams.set('q', query);
    apiUrl.searchParams.set('page_size', '10');

    const resp = await fetch(apiUrl.toString(), {
      headers: WEB_SEARCH_HEADERS,
      signal: AbortSignal.timeout(7000),
    });
    if (!resp.ok) return [];
    const data = (await resp.json().catch((): null => null)) as {
      results?: Array<{
        id?: string;
        title?: string;
        url?: string;
        thumbnail?: string;
        foreign_landing_url?: string;
        license?: string;
        width?: number;
        height?: number;
      }>;
    } | null;
    const results = Array.isArray(data?.results) ? data.results : [];
    const out: WebImageSearchResult[] = [];
    for (const item of results) {
      const fullUrl = String(item?.url || item?.thumbnail || '');
      const thumbUrl = String(item?.thumbnail || item?.url || '');
      if (!fullUrl || !thumbUrl) continue;
      out.push({
        id: `ov_${String(item.id || out.length)}`,
        title: String(item.title || query),
        thumbUrl,
        fullUrl,
        sourceName: 'Openverse',
        sourcePageUrl: item.foreign_landing_url ? String(item.foreign_landing_url) : undefined,
        license: item.license ? String(item.license).toUpperCase() : 'Openverse',
        width: Number(item.width) || undefined,
        height: Number(item.height) || undefined,
      });
    }
    return out;
  } catch {
    return [];
  }
}

export function createGlasswareWebRouter(): Router {
  const router = Router();

  router.post('/api/glassware/web-image-search', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 240) : '';
      const designationFr = typeof req.body?.designationFr === 'string' ? req.body.designationFr.trim().slice(0, 240) : '';
      const domain = req.body?.domain === 'equipment' ? 'equipment' : 'glassware';
      const equipmentType = typeof req.body?.equipmentType === 'string' ? req.body.equipmentType.trim().slice(0, 60) : '';
      const useAiExpansion = req.body?.useAiExpansion !== false;

      if (!rawQuery && !designationFr) {
        return res.status(400).json({ error: 'يرجى كتابة اسم الجهاز أو الوسيلة المخبرية للبحث عن صور مناسبة.' });
      }

      const deterministicQueries =
        domain === 'equipment'
          ? expandEquipmentWebSearchQueries(rawQuery, designationFr, equipmentType)
          : expandGlasswareWebSearchQueries(rawQuery, designationFr);
      let aiSearchQueries: string[] = [];
      let suggestedLabelAr = '';
      let suggestedLabelFr = '';

      if (useAiExpansion) {
        try {
          const resolvedKey = await resolveGeminiKeyForUser(req.user?.uid, {
            preferPersonalKey: Boolean(req.body?.preferPersonalKey),
            encryptedEnvelope: req.body?.encryptedEnvelope,
          });
          if (resolvedKey?.apiKey) {
            const ai = new GoogleGenAI({
              apiKey: resolvedKey.apiKey,
              httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
            });
            const aiPrompt =
              domain === 'equipment'
                ? `Translate and refine this school laboratory equipment/apparatus query into concise English/French scientific image search keywords suitable for Wikimedia Commons and Wikipedia photos.\nInput query: "${rawQuery}"\nTechnical/French hint: "${designationFr}"\nCategory hint: "${equipmentType}"\nReturn JSON with: englishQueries (array of 2 concise search strings focusing on the physical lab device itself), labelAr (clean Arabic name), labelFr (accurate French name).`
                : `Translate and refine this laboratory glassware query into concise English/French scientific image search keywords suitable for Wikimedia Commons and Wikipedia.\nInput query: "${rawQuery}"\nFrench hint: "${designationFr}"\nReturn JSON with: englishQueries (array of 2 concise search strings focusing on the apparatus itself), labelAr (clean Arabic name), labelFr (accurate French name).`;
            const aiResp = await Promise.race([
              ai.models.generateContent({
                model: 'gemini-4-hydrogen',
                contents: aiPrompt,
                config: {
                  responseMimeType: 'application/json',
                  responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                      englishQueries: { type: Type.ARRAY, items: { type: Type.STRING } },
                      labelAr: { type: Type.STRING },
                      labelFr: { type: Type.STRING },
                    },
                    required: ['englishQueries', 'labelAr', 'labelFr'],
                  },
                },
              }),
              new Promise<null>((resolve) => setTimeout(() => resolve(null), 4500)),
            ]);
            const rawText = aiResp?.text?.trim();
            if (rawText) {
              const parsed = JSON.parse(rawText) as {
                englishQueries?: unknown[];
                labelAr?: unknown;
                labelFr?: unknown;
              };
              if (Array.isArray(parsed?.englishQueries)) {
                aiSearchQueries = parsed.englishQueries
                  .map((s) => String(s || '').trim())
                  .filter(Boolean)
                  .slice(0, 2);
              }
              if (typeof parsed?.labelAr === 'string') suggestedLabelAr = parsed.labelAr.trim();
              if (typeof parsed?.labelFr === 'string') suggestedLabelFr = parsed.labelFr.trim();
            }
          }
        } catch {
          // Web search works independently even if Gemini is unavailable or key is unset
        }
      }

      const combinedQueries = Array.from(new Set([...aiSearchQueries, ...deterministicQueries])).slice(0, 3);
      const primaryEngQuery = combinedQueries[0] || rawQuery || designationFr;
      const secondaryQuery = combinedQueries[1] || primaryEngQuery;

      const searchTasks: Promise<WebImageSearchResult[]>[] = [
        searchWikipediaPageImages('en', primaryEngQuery),
        searchWikimediaCommons(primaryEngQuery),
        searchOpenverseImages(primaryEngQuery),
      ];

      if (secondaryQuery !== primaryEngQuery) {
        searchTasks.push(searchWikimediaCommons(secondaryQuery));
      }
      if (designationFr) {
        searchTasks.push(searchWikipediaPageImages('fr', designationFr));
      }
      if (/[\u0600-\u06FF]/.test(rawQuery)) {
        searchTasks.push(searchWikipediaPageImages('ar', rawQuery));
      }

      const batches = await Promise.all(searchTasks);
      const merged = dedupeAndRankWebImages(batches.flat(), 24);
      const sourcesUsed = Array.from(new Set(merged.map((m) => m.sourceName)));

      return res.status(200).json({
        results: merged,
        searchedQueries: combinedQueries,
        aiSuggestedLabelAr: suggestedLabelAr || undefined,
        aiSuggestedLabelFr: suggestedLabelFr || undefined,
        sourcesUsed,
      });
    } catch (error: unknown) {
      const isDev = process.env.NODE_ENV !== 'production';
      if (isDev) console.error('Web image search error:', error);
      return res.status(500).json({
        error: 'حدث خطأ أثناء البحث عن الصور على الويب. يرجى المحاولة مجدداً.',
      });
    }
  });

  router.post('/api/glassware/fetch-web-image', requireAuth, ipApiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      let currentUrl = validateSafeExternalImageUrl(rawUrl);

      const MAX_REDIRECTS = 2;
      const MAX_BYTES = 5_000_000;
      let finalResponse: globalThis.Response | null = null;

      for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
        await assertPublicDnsResolution(currentUrl);
        const resp = await fetch(currentUrl.toString(), {
          method: 'GET',
          redirect: 'manual',
          signal: AbortSignal.timeout(10_000),
          headers: {
            'User-Agent': 'LabEducationDZ/1.0 (https://lab-education.dz)',
            Accept: 'image/jpeg,image/png,image/webp,image/gif;q=0.9,*/*;q=0.1',
          },
        });

        if (resp.status >= 300 && resp.status < 400) {
          const locationHeader = resp.headers.get('location');
          if (!locationHeader || hop === MAX_REDIRECTS) {
            return res.status(400).json({ error: 'تجاوز رابط الصورة عدد التحويلات المسموح بها.' });
          }
          const redirected = new URL(locationHeader, currentUrl);
          currentUrl = validateSafeExternalImageUrl(redirected.toString());
          continue;
        }

        finalResponse = resp;
        break;
      }

      if (!finalResponse || !finalResponse.ok) {
        return res.status(400).json({ error: 'تعذر تحميل الصورة من المصدر الخارجي.' });
      }

      const rawMime = (finalResponse.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      const ALLOWED_RASTER_MIME = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
      if (!ALLOWED_RASTER_MIME.includes(rawMime)) {
        return res.status(400).json({ error: 'الملف المستهدف ليس صورة رقمية مدعومة (JPG / PNG / WEBP).' });
      }

      const contentLength = Number(finalResponse.headers.get('content-length') || 0);
      if (contentLength > MAX_BYTES) {
        return res.status(400).json({ error: 'حجم الصورة يتجاوز الحد الأقصى المسموح به (5 MB).' });
      }

      const reader = finalResponse.body?.getReader();
      const chunks: Uint8Array[] = [];
      let totalSize = 0;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            totalSize += value.byteLength;
            if (totalSize > MAX_BYTES) {
              await reader.cancel().catch(() => undefined);
              return res.status(400).json({ error: 'حجم الصورة يتجاوز الحد الأقصى المسموح به (5 MB).' });
            }
            chunks.push(value);
          }
        }
      } else {
        const ab = await finalResponse.arrayBuffer();
        if (ab.byteLength > MAX_BYTES) {
          return res.status(400).json({ error: 'حجم الصورة يتجاوز الحد الأقصى المسموح به (5 MB).' });
        }
        chunks.push(new Uint8Array(ab));
        totalSize = ab.byteLength;
      }

      if (totalSize === 0) {
        return res.status(400).json({ error: 'ملف الصورة المستلم فارغ.' });
      }

      const buffer = Buffer.concat(chunks.map((c) => Buffer.from(c)));
      const normalizedMime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
      const dataUrl = `data:${normalizedMime};base64,${buffer.toString('base64')}`;

      return res.status(200).json({
        dataUrl,
        mimeType: normalizedMime,
        bytes: totalSize,
      });
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : '';
      const msg =
        errorMsg && /[\u0600-\u06FF]/.test(errorMsg)
          ? errorMsg
          : 'تعذر جلب الصورة من الويب بأمان. جرب اختيار نتيجة أخرى أو رفع الصورة من جهازك.';
      return res.status(400).json({ error: msg });
    }
  });

  return router;
}
