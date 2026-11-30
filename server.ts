import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import admin from 'firebase-admin';
import fs from 'fs';

import { GoogleGenAI, Type } from '@google/genai';
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';
import { isCorsOriginAllowed } from './src/utils/aiEndpointUtils.ts';

// ─── Rate Limiter الأمني ──────────────────────────────────────────────────
// تم تصميم هذا النظام ليكون "جاهزاً للسحاب". حالياً يعمل في الذاكرة (MemoryStore)،
// وإذا نُشر التطبيق على عدة خوادم (Horizontal Scaling)، يمكن تبديل المخزن بـ RedisStore.

interface RateLimitStore {
  increment: (key: string, windowMs: number) => Promise<{ count: number; resetAt: number }>;
}

/**
 * مخزن بسيط في الذاكرة للتحكم في عدد الطلبات.
 * ملاحظة: هذا المخزن يُفقد عند إعادة تشغيل الخادم ولا يُشارك بين المثيلات المختلفة.
 */
class MemoryStore implements RateLimitStore {
  private hits = new Map<string, { count: number; resetAt: number }>();

  async increment(key: string, windowMs: number) {
    const now = Date.now();
    const entry = this.hits.get(key);

    if (!entry || now > entry.resetAt) {
      const newEntry = { count: 1, resetAt: now + windowMs };
      this.hits.set(key, newEntry);
      return newEntry;
    }

    entry.count++;
    return entry;
  }
}

/**
 * مخزن Redis للتحكم في عدد الطلبات لسيرفرات Scale-out.
 */
import Redis from 'ioredis';

class RedisStore implements RateLimitStore {
  private redis: Redis;

  constructor(redisClient: Redis) {
    this.redis = redisClient;
  }

  async increment(key: string, windowMs: number) {
    const now = Date.now();
    const redisKey = `rate-limit:${key}`;
    const windowSeconds = Math.ceil(windowMs / 1000);

    const pipeline = this.redis.pipeline();
    pipeline.incr(redisKey);
    pipeline.pttl(redisKey);
    const results = await pipeline.exec();

    if (!results) {
      return { count: 1, resetAt: now + windowMs };
    }

    const count = (results[0][1] as number) || 1;
    let ttl = results[1][1] as number;

    // Set TTL if it's a new key (-1 means no TTL, -2 means doesn't exist but incr created it without ttl)
    if (ttl === -1 || count === 1) {
      await this.redis.expire(redisKey, windowSeconds);
      ttl = windowMs;
    } else if (ttl < 0) {
       ttl = windowMs; // Fallback
    }

    return { count, resetAt: now + ttl };
  }
}

const activeRateLimitStore = process.env.REDIS_URL 
  ? new RedisStore(new Redis(process.env.REDIS_URL)) 
  : new MemoryStore();

function createRateLimiter(windowMs: number, maxRequests: number, store: RateLimitStore = activeRateLimitStore) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const key = req.ip ?? 'unknown';
      const result = await store.increment(key, windowMs);

      if (result.count > maxRequests) {
        return res.status(429).json({ 
          error: 'طلبات كثيرة جداً. يرجى الانتظار قليلاً.',
          retryAfter: Math.ceil((result.resetAt - Date.now()) / 1000)
        });
      }
      next();
    } catch (error) {
      // في حال فشل Rate Limiter، نمرر الطلب لضمان استمرارية الخدمة
      next();
    }
  };
}

const geminiLimiter   = createRateLimiter(60_000, 30);   // 30 طلب / دقيقة
const adminLimiter    = createRateLimiter(60_000, 5);     // 5  طلبات / دقيقة

const userGeminiLimiter = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const key = req.user?.uid || req.ip || 'unknown';
    const result = await activeRateLimitStore.increment(`gemini:${key}`, 60_000);
    if (result.count > 30) {
      return res.status(429).json({ 
        error: 'تم تجاوز الحد المسموح من طلبات الذكاء الاصطناعي (30 طلب/دقيقة). يرجى الانتظار دقيقة واحدة.',
        retryAfter: Math.ceil((result.resetAt - Date.now()) / 1000)
      });
    }
    next();
  } catch (error) {
    next();
  }
};
// ──────────────────────────────────────────────────────────────────────────

// ─── حماية نقاط الإدارة: localhost فقط ────────────────────────────────────
function requireLocalhost(req: Request, res: Response, next: NextFunction) {
  const socketIp = req.socket.remoteAddress ?? '';
  const isSocketLocal = socketIp === '127.0.0.1' || socketIp === '::1' || socketIp === '::ffff:127.0.0.1';
  const ip = req.ip ?? '';
  const isIpLocal = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';

  if (!isSocketLocal || !isIpLocal) {
    return res.status(403).json({
      error: 'هذا المسار متاح من الخادم المحلي فقط.'
    });
  }
  next();
}
// ──────────────────────────────────────────────────────────────────────────

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));

  // Allow cross-origin API requests from GitHub Pages, Cloud Run, and configured APP_URL
  const configuredCorsOrigins = [
    process.env.APP_URL,
    process.env.CORS_ORIGIN,
  ].filter((v): v is string => Boolean(v && v.trim()));

  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const requestOrigin = req.headers.origin;
    if (requestOrigin && isCorsOriginAllowed(requestOrigin, configuredCorsOrigins)) {
      res.setHeader('Access-Control-Allow-Origin', requestOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-School-Id');
    }
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  // 1. ABSOLUTE PRIORITY: Facebook Verification
  app.get('/fbvthxxtta2cr1lkxsr1x7syknal90.html', (req, res) => {
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.status(200).send('fbvthxxtta2cr1lkxsr1x7syknal90');
  });

  // 2. API Gemini proxy — يتطلب مصادقة Firebase + Rate Limiting لكل مستخدم + فحص المدخلات
  app.post('/api/gemini', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: 'Server is missing Gemini API key configuration.' });
      }

      let { model, contents, config } = req.body;
      if (!contents) {
        return res.status(400).json({ error: 'Missing contents field.' });
      }

      // Input length limit (25,000 characters)
      const contentStr = typeof contents === 'string' ? contents : JSON.stringify(contents);
      if (contentStr.length > 25000) {
        return res.status(400).json({ error: 'حجم الطلب يتجاوز الحد المسموح به (25000 حرف).' });
      }

      // Model allowlist
      const ALLOWED_MODELS = ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
      if (!model || !ALLOWED_MODELS.includes(model)) {
        model = 'gemini-4-hydrogen';
      }

      const safeConfig: Record<string, any> | undefined =
        config && typeof config === 'object' && !Array.isArray(config)
          ? (['systemInstruction', 'temperature', 'topP', 'topK', 'maxOutputTokens', 'responseMimeType', 'responseSchema'] as const).reduce(
              (acc, key) => {
                if (config[key] !== undefined) acc[key] = config[key];
                return acc;
              },
              {} as Record<string, any>
            )
          : undefined;

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      // Resilient fallback list in case of 503 high demand or 429 rate limiting
      const candidateModels = [
        model,
        'gemini-4-hydrogen',
        'gemini-3.1-flash-lite'
      ];
      const modelsToTry = Array.from(new Set(candidateModels));

      let lastError: any = null;
      for (const currentModel of modelsToTry) {
        try {
          const response = await ai.models.generateContent({ model: currentModel, contents, config: safeConfig });
          return res.status(200).json({ text: response.text });
        } catch (err: any) {
          lastError = err;
          const status = err?.status || err?.code;
          const msg = err?.message || String(err);
          const isDemandError = status === 503 || 
            status === 429 || 
            msg.includes('503') || 
            msg.includes('429') || 
            msg.includes('high demand') || 
            msg.includes('UNAVAILABLE') || 
            msg.includes('RESOURCE_EXHAUSTED');

          if (isDemandError) {
            console.warn(`Model ${currentModel} returned 503/high demand, trying fallback model...`);
            await new Promise(resolve => setTimeout(resolve, 600));
            continue;
          }
          break;
        }
      }

      throw lastError;
    } catch (error: any) {
      const isDev = process.env.NODE_ENV !== 'production';
      if (isDev) console.error('Gemini error:', error);
      res.status(500).json({ error: isDev ? (error.message || 'Failed') : 'خطأ في خادم الذكاء الاصطناعي.' });
    }
  });

  // 2a. Multimodal Glassware Identification Endpoint (Text + Image Upload)
  app.post('/api/gemini/glassware-identify', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: 'مفتاح الذكاء الاصطناعي غير مهيأ على الخادم.' });
      }

      const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 1000) : '';
      const rawImageBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64.trim() : '';
      const rawMimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : 'image/jpeg';
      const catalogSummary = Array.isArray(req.body?.catalogSummary)
        ? req.body.catalogSummary.slice(0, 80)
        : [];

      if (!rawQuery && !rawImageBase64) {
        return res.status(400).json({ error: 'يرجى رفع صورة الزجاجية أو كتابة تسميتها على الأقل.' });
      }

      if (rawImageBase64.length > 3_500_000) {
        return res.status(400).json({ error: 'حجم الصورة كبير جداً. يرجى اختيار صورة أصغر.' });
      }

      const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
      const safeMimeType = ALLOWED_MIME_TYPES.includes(rawMimeType) ? rawMimeType : 'image/jpeg';

      const GLASSWARE_IMAGE_KEYS = [
        'beaker',
        'erlenmeyer',
        'graduated_cylinder',
        'volumetric_flask',
        'mohr_burette',
        'volumetric_pipette',
        'graduated_pipette',
        'test_tube',
        'round_flask',
        'stirring_rod',
        'separatory_funnel',
        'liebig_condenser',
        'filter_funnel',
        'woulfe_bottle',
        'petri_dish',
        'watch_glass',
        'dropper_bottle',
        'porcelain_crucible',
        'desiccator',
        'alcohol_lamp',
        'mortar_pestle',
        'crystallizer',
        'buchner_funnel',
        'reagent_bottle',
        'lab_thermometer',
        'kipp_apparatus',
        'microscope_slides',
        'evaporating_dish',
        'wash_bottle',
        'soxhlet_extractor',
        'vigreux_column',
        'u_tube_electrolysis',
        'gas_syringe',
        'dropping_funnel',
        'reagent_bottle_clear',
        'buchner_vacuum_flask',
        'allihn_condenser',
        'vacuum_bell_jar',
        'side_arm_test_tube',
        'footed_glass',
      ];

      const compactCatalogHint = catalogSummary
        .map((c: any) => `${String(c.id || '')}: ${String(c.nameAr || '')} (${String(c.designationFr || '')}) [img:${String(c.imageKey || '')}]`)
        .join('\n');

      const promptText = `You are an expert Algerian Ministry of National Education physics, chemistry, and biology laboratory curator & equipment specialist.
Identify the laboratory glassware or porcelain item described by the user or shown in the uploaded image.

${rawQuery ? `User query / name hint: "${rawQuery}"` : 'User uploaded an image without text; identify the glassware precisely from visual shape, necks, graduations, spouts, stoppers, or side-arms.'}

Existing catalog reference (check if it matches an exact existing model, or leave matchedCatalogId empty if this is a distinct new model such as a 3-neck flask, Graham coil condenser, Soxhlet adapter, Thiele tube, Dean-Stark trap, etc.):
${compactCatalogHint || '(none provided)'}

Return strictly structured JSON using professional Algerian Arabic scientific terminology and accurate French designation:
- nameAr: concise Arabic model name without forcing capacity if multi-size (e.g. "حوجلة كروية بثلاث أعناق")
- designationFr: accurate French lab designation (e.g. "Ballon tricol à cols rodés en verre borosilicaté")
- type: short Arabic type label (e.g. "حوجلة ثلاثية الأعناق", "مكثف", "قمع")
- category: one of ['heating_mixing', 'volumetric_measuring', 'titration_pipetting', 'tubes_rods', 'distillation_separation', 'biology_containers', 'storage_general']
- categoryAr: Arabic category title matching category
- material: construction material in Arabic (e.g. "زجاج البوروسيليكات 3.3 (Pyrex)")
- capacities: array of 2-5 standard lab capacities/dimensions (e.g. ["100 ml", "250 ml", "500 ml"])
- defaultCapacity: primary capacity from capacities array (or matching user query)
- precisionClass: accuracy or design class in Arabic
- thermalResistance: thermal/chemical resistance note in Arabic
- primaryUses: practical school/university laboratory uses in Arabic (1-2 sentences)
- careAndSafety: cleaning, storage, and breakage prevention rules in Arabic (1-2 sentences)
- defaultUnit: "قطعة" or "علبة" or "كغ"
- defaultLocation: recommended cabinet/shelf location in Arabic (e.g. "خزانة الفصل والتقطير — الرف E2")
- suggestedQuantity: sensible integer stock quantity (e.g. 2 to 10)
- keywords: 4-6 search keywords in Arabic and French
- matchedCatalogId: exact matching ID from existing catalog ONLY if it is the exact same apparatus; otherwise ""
- imageKey: closest visual silhouette key from the allowed enum
- confidenceNote: 1 short Arabic sentence explaining what was detected`;

      const parts: any[] = [{ text: promptText }];
      if (rawImageBase64) {
        parts.push({
          inlineData: {
            mimeType: safeMimeType,
            data: rawImageBase64,
          },
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const candidateModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
      let lastError: any = null;

      for (const currentModel of candidateModels) {
        try {
          const response = await ai.models.generateContent({
            model: currentModel,
            contents: [{ role: 'user', parts }],
            config: {
              temperature: 0.2,
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  nameAr: { type: Type.STRING },
                  designationFr: { type: Type.STRING },
                  type: { type: Type.STRING },
                  category: {
                    type: Type.STRING,
                    enum: [
                      'heating_mixing',
                      'volumetric_measuring',
                      'titration_pipetting',
                      'tubes_rods',
                      'distillation_separation',
                      'biology_containers',
                      'storage_general',
                    ],
                  },
                  categoryAr: { type: Type.STRING },
                  material: { type: Type.STRING },
                  capacities: { type: Type.ARRAY, items: { type: Type.STRING } },
                  defaultCapacity: { type: Type.STRING },
                  precisionClass: { type: Type.STRING },
                  thermalResistance: { type: Type.STRING },
                  primaryUses: { type: Type.STRING },
                  careAndSafety: { type: Type.STRING },
                  defaultUnit: { type: Type.STRING },
                  defaultLocation: { type: Type.STRING },
                  suggestedQuantity: { type: Type.NUMBER },
                  keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                  matchedCatalogId: { type: Type.STRING },
                  imageKey: { type: Type.STRING, enum: GLASSWARE_IMAGE_KEYS },
                  confidenceNote: { type: Type.STRING },
                },
                required: [
                  'nameAr',
                  'designationFr',
                  'type',
                  'category',
                  'material',
                  'capacities',
                  'defaultCapacity',
                  'precisionClass',
                  'thermalResistance',
                  'primaryUses',
                  'careAndSafety',
                  'defaultUnit',
                  'defaultLocation',
                  'suggestedQuantity',
                  'keywords',
                  'matchedCatalogId',
                  'imageKey',
                  'confidenceNote',
                ],
              },
            },
          });

          const rawText = (response.text ?? '{}').trim();
          const parsed = JSON.parse(rawText);
          return res.status(200).json(parsed);
        } catch (err: any) {
          lastError = err;
          const status = err?.status || err?.code;
          const msg = err?.message || String(err);
          const isDemandError =
            status === 503 ||
            status === 429 ||
            msg.includes('503') ||
            msg.includes('429') ||
            msg.includes('high demand') ||
            msg.includes('UNAVAILABLE') ||
            msg.includes('RESOURCE_EXHAUSTED');
          if (isDemandError) {
            await new Promise(resolve => setTimeout(resolve, 600));
            continue;
          }
          break;
        }
      }

      throw lastError;
    } catch (error: any) {
      const isDev = process.env.NODE_ENV !== 'production';
      if (isDev) console.error('Glassware identify error:', error);
      return res.status(500).json({
        error: isDev
          ? error?.message || 'فشل تحليل الزجاجية بالذكاء الاصطناعي.'
          : 'تعذر تحليل الزجاجية بالذكاء الاصطناعي حالياً. يرجى المحاولة مجدداً.',
      });
    }
  });

  // 2b. Owner-Only AI Executive Summary & Anomaly Detection Endpoint
  app.post('/api/admin/ai-insights', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      if (!req.isOwner) {
        return res.status(403).json({
          error: 'هذا المسار محصور بمالك المشروع الموثق فقط.',
        });
      }

      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: 'مفتاح الذكاء الاصطناعي غير مهيأ على الخادم.' });
      }

      const payload = req.body || {};
      const serialized = JSON.stringify(payload).slice(0, 22000);

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Analyze this anonymized platform operational snapshot for LabEducationDZ (Algerian School Laboratories Management Platform) and provide a concise executive briefing, anomaly alerts, and actionable recommendations in Arabic with exact technical identifiers where helpful.\n\nSnapshot JSON:\n${serialized}`,
        config: {
          systemInstruction:
            'You are a senior systems & laboratory governance analyst assisting the platform owner. Respond strictly in structured JSON. Never fabricate metrics not present in the snapshot. Keep Arabic crisp, direct, and executive.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              executiveSummary: {
                type: Type.STRING,
                description: '2-4 sentence executive briefing in Arabic summarizing platform health, activity, and key risks.',
              },
              riskLevel: {
                type: Type.STRING,
                enum: ['nominal', 'elevated', 'critical'],
              },
              anomalies: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    severity: { type: Type.STRING, enum: ['info', 'warning', 'critical'] },
                    category: { type: Type.STRING },
                    evidence: { type: Type.STRING },
                    affectedTarget: { type: Type.STRING },
                    recommendation: { type: Type.STRING },
                  },
                },
              },
              actionItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    priority: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
                    action: { type: Type.STRING },
                    targetWorkspace: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      return res.status(200).json(parsed);
    } catch (error: any) {
      const statusCode = Number(error?.status || error?.code) || 500;
      const safeStatus = statusCode >= 400 && statusCode < 600 ? statusCode : 500;
      return res.status(safeStatus).json({
        error: error?.message || 'تعذر توليد التحليل الذكي من الخادم.',
      });
    }
  });


  // 3. /api/setup-admin — localhost فقط + Rate Limiting
  app.post('/api/setup-admin', requireLocalhost, adminLimiter, async (req, res) => {
    try {
      const { email, serviceAccountJson, idToken } = req.body;
      if (!email || !serviceAccountJson || !idToken) {
        return res.status(400).json({ error: 'Missing email, serviceAccountJson, or idToken' });
      }

      let parsedConfig;
      if (typeof serviceAccountJson === 'string') {
        parsedConfig = JSON.parse(serviceAccountJson);
      } else {
        parsedConfig = serviceAccountJson;
      }

      const appName = `adminApp-${Date.now()}`;
      const adminApp = admin.initializeApp({
        credential: admin.credential.cert(parsedConfig)
      }, appName);

      // Verify token and admin claim
      let decodedToken;
      try {
        decodedToken = await adminApp.auth().verifyIdToken(idToken);
      } catch (err) {
        await adminApp.delete();
        return res.status(401).json({ error: 'Invalid ID token' });
      }

      if (!decodedToken.admin) {
        await adminApp.delete();
        return res.status(403).json({ error: 'Caller is not an admin' });
      }

      // Perform operation
      const user = await adminApp.auth().getUserByEmail(email);
      await adminApp.auth().setCustomUserClaims(user.uid, { admin: true });
      
      // Audit log
      const appletConfigPath = path.join(process.cwd(), 'firebase-applet-config.json');
      let dbId: string | undefined;
      if (fs.existsSync(appletConfigPath)) {
        const config = JSON.parse(fs.readFileSync(appletConfigPath, 'utf8'));
        dbId = config.firestoreDatabaseId;
      }
      const { getFirestore } = await import('firebase-admin/firestore');
      const db = getFirestore(adminApp, dbId);
      await db.collection('audit_logs').add({
        action: 'setup-admin',
        callerUid: decodedToken.uid,
        callerEmail: decodedToken.email,
        targetEmail: email,
        timestamp: admin.firestore.FieldValue.serverTimestamp()
      });

      await adminApp.delete();

      res.status(200).json({ success: true, message: `Successfully assigned admin claim to ${email}` });
    } catch (error: any) {
      if (process.env.NODE_ENV !== 'production') console.error('setup-admin error:', error);
      res.status(500).json({ error: error.message || 'Failed to assign admin claim' });
    }
  });

  // 4. /api/migrate-schools — localhost فقط + Rate Limiting
  app.post('/api/migrate-schools', requireLocalhost, adminLimiter, async (req, res) => {
    try {
      const { serviceAccountJson, idToken } = req.body;
      if (!serviceAccountJson || !idToken) {
        return res.status(400).json({ error: 'Missing serviceAccountJson or idToken' });
      }

      let parsedConfig;
      if (typeof serviceAccountJson === 'string') {
        parsedConfig = JSON.parse(serviceAccountJson);
      } else {
        parsedConfig = serviceAccountJson;
      }

      const appName = `migrateApp-${Date.now()}`;
      const adminApp = admin.initializeApp({
        credential: admin.credential.cert(parsedConfig)
      }, appName);

      // Verify token and admin claim
      let decodedToken;
      try {
        decodedToken = await adminApp.auth().verifyIdToken(idToken);
      } catch (err) {
        await adminApp.delete();
        return res.status(401).json({ error: 'Invalid ID token' });
      }

      if (!decodedToken.admin) {
        await adminApp.delete();
        return res.status(403).json({ error: 'Caller is not an admin' });
      }

      const appletConfigPath = path.join(process.cwd(), 'firebase-applet-config.json');
      let dbId: string | undefined;
      if (fs.existsSync(appletConfigPath)) {
        const config = JSON.parse(fs.readFileSync(appletConfigPath, 'utf8'));
        dbId = config.firestoreDatabaseId;
      }

      const { getFirestore } = await import('firebase-admin/firestore');
      const db = getFirestore(adminApp, dbId);

      // Audit log
      await db.collection('audit_logs').add({
        action: 'migrate-schools',
        callerUid: decodedToken.uid,
        callerEmail: decodedToken.email,
        timestamp: admin.firestore.FieldValue.serverTimestamp()
      });

      const { SCHOOL_DB } = await import('./src/data/schools');

      const directoratesList: any[] = [];
      const batchList: any[] = [];
      let currentBatch = db.batch();
      let operationCount = 0;

      for (const [dirId, dirData] of Object.entries(SCHOOL_DB)) {
        const anyDir = dirData as any;
        directoratesList.push({ id: dirId, name: anyDir.name });

        const docRef = db.collection('schools').doc(dirId);
        currentBatch.set(docRef, anyDir);
        operationCount++;

        if (operationCount >= 400) {
          batchList.push(currentBatch.commit());
          currentBatch = db.batch();
          operationCount = 0;
        }
      }

      const metaRef = db.collection('school_metadata').doc('directorates');
      currentBatch.set(metaRef, { list: directoratesList });
      batchList.push(currentBatch.commit());

      await Promise.all(batchList);
      await adminApp.delete();
      res.status(200).json({ success: true, message: 'Successfully migrated schools database.' });
    } catch (error: any) {
      if (process.env.NODE_ENV !== 'production') console.error('migrate-schools error:', error);
      res.status(500).json({ error: error.message || 'Failed to migrate schools db' });
    }
  });

  // 5. School Directory Endpoints (Lightweight subset delivery)
  app.get('/api/schools/wilayas', async (_req, res) => {
    try {
      const { SCHOOL_DB } = await import('./src/data/schools');
      const list = Object.entries(SCHOOL_DB).map(([id, data]) => {
        const wilayaNum = parseInt(id.slice(0, 2), 10) || 99;
        return {
          id,
          name: data.name,
          wilayaNum
        };
      }).sort((a, b) => a.wilayaNum - b.wilayaNum || a.name.localeCompare(b.name, 'ar'));
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to load wilayas' });
    }
  });

  app.get('/api/schools/wilaya/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { SCHOOL_DB } = await import('./src/data/schools');
      const wilayaData = (SCHOOL_DB as any)[id];
      if (!wilayaData) {
        return res.status(404).json({ error: 'Wilaya not found' });
      }
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.json({ id, name: wilayaData.name, communes: wilayaData.communes });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to load wilaya details' });
    }
  });

  // 6. /api/schools/search — مفتوح لكن مع Rate Limiting
  app.post('/api/schools/search', geminiLimiter, async (req, res) => {
    try {
      const { suggestion } = req.body;
      if (!suggestion || !suggestion.name) {
        return res.status(400).json({ error: 'Missing suggestion name' });
      }

      const { SCHOOL_DB } = await import('./src/data/schools');

      const normalizedSuggestion = suggestion.name.toLowerCase().trim();
      let bestMatch = null;
      let maxScore = 0;

      for (const [dirId, dir] of Object.entries(SCHOOL_DB) as Array<[string, any]>) {
        const dirName = dir.name.toLowerCase();
        const dirHint = suggestion.directorate?.toLowerCase() || '';
        const dirMatch = dirHint && (dirName.includes(dirHint) || dirHint.includes(dirName));

        for (const [comId, com] of Object.entries(dir.communes) as Array<[string, any]>) {
          const comName = com.name.toLowerCase();
          const comHint = suggestion.commune?.toLowerCase() || '';
          const comMatch = comHint && (comName.includes(comHint) || comHint.includes(comName));

          for (const [cycle, schools] of Object.entries(com.cycles) as Array<[string, any]>) {
            const cycleHint = suggestion.cycle?.toLowerCase() || '';
            const cycleMatch = cycleHint && (cycle.toLowerCase().includes(cycleHint) || cycleHint.includes(cycle.toLowerCase()));

            for (const school of schools) {
              const normalizedSchool = school.name.toLowerCase().trim();
              let score = 0;

              if (normalizedSchool === normalizedSuggestion) score += 100;
              else if (normalizedSchool.includes(normalizedSuggestion) || normalizedSuggestion.includes(normalizedSchool)) score += 50;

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

      res.status(200).json({ bestMatch });
    } catch (error: any) {
      if (process.env.NODE_ENV !== 'production') console.error('schools/search error:', error);
      res.status(500).json({ error: error.message || 'Failed to search schools' });
    }
  });

  // Mount dbRoutes (Drizzle / PostgreSQL)
  const dbRoutesModule = await import('./src/routes/dbRoutes.ts');
  app.use('/api/db', dbRoutesModule.default);

  // 6. Vite dev middleware أو static في الإنتاج
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
