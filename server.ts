import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import dns from 'node:dns/promises';

import { GoogleGenAI, Type } from '@google/genai';
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';
import { isCorsOriginAllowed } from './src/utils/aiEndpointUtils.ts';
import { classifyGeminiApiError } from './src/lib/aiKeyCrypto.ts';
import {
  deleteUserAiKey,
  getUserAiKeyStatus,
  resolveGeminiKeyForUser,
  saveUserAiKey,
  testUserAiKey,
  verifyStoredEnvelope,
  VaultHttpError,
} from './src/lib/userAiKeyVault.ts';
import {
  WebImageSearchResult,
  dedupeAndRankWebImages,
  expandGlasswareWebSearchQueries,
  isBlockedIpOrHost,
  validateSafeExternalImageUrl,
} from './src/utils/webImageSearchUtils.ts';
import {
  hasPdfMagicHeader,
  validateSafeExternalPdfUrl,
} from './src/utils/pdfViewerUtils.ts';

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

const activeRateLimitStore: RateLimitStore = new MemoryStore();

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
    } catch {
      next();
    }
  };
}

const geminiLimiter = createRateLimiter(60_000, 30);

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
  } catch {
    next();
  }
};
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

  const sendVaultError = (res: Response, error: unknown) => {
    if (error instanceof VaultHttpError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
        ...(error.keySource ? { keySource: error.keySource } : {}),
        ...(error.canDelegateToFunctions ? { canDelegateToFunctions: true } : {}),
      });
    }
    const isDev = process.env.NODE_ENV !== 'production';
    if (isDev) console.error('Vault error:', error);
    return res.status(500).json({
      error: isDev && error instanceof Error ? error.message : 'تعذر الوصول إلى إعدادات مفتاح الذكاء الاصطناعي.',
    });
  };

  // 1a. Per-user encrypted Gemini API key management routes
  app.get('/api/user/ai-key', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const status = await getUserAiKeyStatus(req.user!.uid);
      return res.status(200).json(status);
    } catch (error) {
      return sendVaultError(res, error);
    }
  });

  app.post('/api/user/ai-key/verify', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const clientEnvelope = req.body?.encryptedEnvelope;
      const result = await verifyStoredEnvelope(req.user!.uid, clientEnvelope);
      return res.status(200).json(result);
    } catch (error) {
      return sendVaultError(res, error);
    }
  });

  app.put('/api/user/ai-key', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const apiKey = typeof req.body?.apiKey === 'string' ? req.body.apiKey : '';
      const status = await saveUserAiKey(req.user!.uid, apiKey);
      return res.status(200).json(status);
    } catch (error) {
      return sendVaultError(res, error);
    }
  });

  app.post('/api/user/ai-key/test', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const candidateApiKey = typeof req.body?.apiKey === 'string' ? req.body.apiKey : undefined;
      const clientEnvelope = req.body?.encryptedEnvelope;
      const result = await testUserAiKey(req.user!.uid, candidateApiKey, clientEnvelope);
      return res.status(200).json(result);
    } catch (error) {
      return sendVaultError(res, error);
    }
  });

  app.delete('/api/user/ai-key', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const status = await deleteUserAiKey(req.user!.uid);
      return res.status(200).json(status);
    } catch (error) {
      return sendVaultError(res, error);
    }
  });

  // 2. API Gemini proxy — يتطلب مصادقة Firebase + Rate Limiting لكل مستخدم + مفتاح شخصي مشفر أو مشترك
  app.post('/api/gemini', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    let resolvedKeySource: 'personal' | 'shared' = 'shared';
    try {
      const preferPersonalKey = Boolean(req.body?.preferPersonalKey);
      const encryptedEnvelope = req.body?.encryptedEnvelope;
      const resolvedKey = await resolveGeminiKeyForUser(req.user?.uid, {
        preferPersonalKey,
        encryptedEnvelope,
      });
      resolvedKeySource = resolvedKey.keySource;
      const apiKey = resolvedKey.apiKey;

      let { model, contents, config } = req.body;
      if (!contents) {
        return res.status(400).json({ error: 'Missing contents field.' });
      }

      // Input length limit (allow up to 4 MB for multimodal inlineData images, 25 KB for text-only)
      const contentStr = typeof contents === 'string' ? contents : JSON.stringify(contents);
      const maxLen = contentStr.includes('inlineData') ? 4_000_000 : 25_000;
      if (contentStr.length > maxLen) {
        return res.status(400).json({ error: 'حجم الطلب يتجاوز الحد المسموح به.' });
      }

      // Model allowlist
      const ALLOWED_MODELS = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
      if (!model || !ALLOWED_MODELS.includes(model)) {
        model = 'gemini-4-hydrogen';
      }

      const safeConfig: Record<string, any> | undefined =
        config && typeof config === 'object' && !Array.isArray(config)
          ? (['systemInstruction', 'maxOutputTokens', 'responseMimeType', 'responseSchema', 'thinkingConfig'] as const).reduce(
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
          res.setHeader('X-AI-Key-Source', resolvedKeySource);
          if (resolvedKey.vaultDecryptFailed) {
            res.setHeader('X-AI-Vault-Reset-Needed', '1');
          }
          return res.status(200).json({
            text: response.text,
            keySource: resolvedKeySource,
            ...(resolvedKey.vaultDecryptFailed ? { vaultNeedsResave: true } : {}),
          });
        } catch (err: any) {
          lastError = err;
          const classified = classifyGeminiApiError(err, resolvedKeySource);
          if (classified.code === 'USER_KEY_INVALID' || classified.code === 'SHARED_KEY_INVALID') {
            break;
          }
          const isDemandError = classified.code === 'AI_SERVICE_BUSY' || classified.code === 'KEY_QUOTA_EXCEEDED';

          if (isDemandError) {
            console.warn(`Model ${currentModel} returned 503/429, trying fallback model...`);
            await new Promise(resolve => setTimeout(resolve, 600));
            continue;
          }
          break;
        }
      }

      throw lastError;
    } catch (error: any) {
      if (error instanceof VaultHttpError) {
        return sendVaultError(res, error);
      }
      const isDev = process.env.NODE_ENV !== 'production';
      if (isDev) console.error('Gemini error:', error);
      const classified = classifyGeminiApiError(error, resolvedKeySource);
      return res.status(classified.statusCode).json({
        error: classified.code === 'AI_REQUEST_FAILED' && isDev && error?.message ? error.message : classified.messageAr,
        code: classified.code,
        keySource: resolvedKeySource,
      });
    }
  });

  // 2-transcribe. Voice Dictation Audio Transcription Endpoint (gemini-3.5-transcribe)
  app.post('/api/gemini/transcribe', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    let resolvedKeySource: 'personal' | 'shared' = 'shared';
    try {
      const preferPersonalKey = Boolean(req.body?.preferPersonalKey);
      const encryptedEnvelope = req.body?.encryptedEnvelope;
      const resolvedKey = await resolveGeminiKeyForUser(req.user?.uid, {
        preferPersonalKey,
        encryptedEnvelope,
      });
      resolvedKeySource = resolvedKey.keySource;
      const apiKey = resolvedKey.apiKey;

      const rawAudioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
      const rawMimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().split(';')[0] : 'audio/webm';
      const languageHint = typeof req.body?.languageHint === 'string' ? req.body.languageHint.trim().slice(0, 120) : 'Arabic or French';

      if (!rawAudioBase64) {
        return res.status(400).json({ error: 'لم يتم استلام أي تسجيل صوتي للنسخ.' });
      }
      if (rawAudioBase64.length > 5_000_000) {
        return res.status(400).json({ error: 'مدة التسجيل الصوتي تتجاوز الحد المسموح به.' });
      }

      const ALLOWED_AUDIO_MIME = [
        'audio/webm',
        'audio/mp3',
        'audio/mpeg',
        'audio/wav',
        'audio/ogg',
        'audio/mp4',
        'audio/aac',
      ];
      const safeMimeType = ALLOWED_AUDIO_MIME.includes(rawMimeType) ? rawMimeType : 'audio/webm';

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMimeType,
                data: rawAudioBase64,
              },
            },
            {
              text: `Transcribe this voice recording accurately as clean plain text in ${languageHint}. Keep scientific terms and numbers accurate. Return only the transcribed text without extra commentary.`,
            },
          ],
        },
      });

      res.setHeader('X-AI-Key-Source', resolvedKeySource);
      if (resolvedKey.vaultDecryptFailed) {
        res.setHeader('X-AI-Vault-Reset-Needed', '1');
      }
      return res.status(200).json({
        text: (response.text ?? '').trim(),
        keySource: resolvedKeySource,
        ...(resolvedKey.vaultDecryptFailed ? { vaultNeedsResave: true } : {}),
      });
    } catch (error: any) {
      if (error instanceof VaultHttpError) {
        return sendVaultError(res, error);
      }
      const isDev = process.env.NODE_ENV !== 'production';
      if (isDev) console.error('Gemini transcribe error:', error);
      const classified = classifyGeminiApiError(error, resolvedKeySource);
      return res.status(classified.statusCode).json({
        error: classified.code === 'AI_REQUEST_FAILED' && isDev && error?.message ? error.message : classified.messageAr,
        code: classified.code,
        keySource: resolvedKeySource,
      });
    }
  });

  // 2-tts. Spoken Arabic Response Endpoint (gemini-3.8-flash-lite-tts via v1beta)
  app.post('/api/gemini/tts', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    let resolvedKeySource: 'personal' | 'shared' = 'shared';
    try {
      const preferPersonalKey = Boolean(req.body?.preferPersonalKey);
      const encryptedEnvelope = req.body?.encryptedEnvelope;
      const resolvedKey = await resolveGeminiKeyForUser(req.user?.uid, {
        preferPersonalKey,
        encryptedEnvelope,
      });
      resolvedKeySource = resolvedKey.keySource;
      const apiKey = resolvedKey.apiKey;

      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      if (!rawText) {
        return res.status(400).json({ error: 'النص المطلوب قراءته صوتياً فارغ.' });
      }
      const safeText = rawText.slice(0, 3500);
      const allowedVoices = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'] as const;
      const requestedVoice = typeof req.body?.voiceName === 'string' ? req.body.voiceName.trim() : 'Kore';
      const voiceName = (allowedVoices as readonly string[]).includes(requestedVoice) ? requestedVoice : 'Kore';
      const styleHint =
        typeof req.body?.style === 'string' && req.body.style.trim()
          ? req.body.style.trim().slice(0, 160)
          : 'Clear, calm, articulate Modern Standard Arabic laboratory assistant';

      // speechMetadata and speechConfig require v1beta on @google/genai >= 3.0.0
      const ttsAi = new GoogleGenAI({
        apiKey,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: safeText,
                speechMetadata: {
                  style: styleHint,
                },
              } as any,
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!audioBase64) {
        return res.status(502).json({ error: 'تعذر توليد الصوت من نموذج Gemini TTS.' });
      }

      res.setHeader('X-AI-Key-Source', resolvedKeySource);
      if (resolvedKey.vaultDecryptFailed) {
        res.setHeader('X-AI-Vault-Reset-Needed', '1');
      }
      return res.status(200).json({
        audioBase64,
        mimeType: 'audio/wav',
        keySource: resolvedKeySource,
        ...(resolvedKey.vaultDecryptFailed ? { vaultNeedsResave: true } : {}),
      });
    } catch (error: any) {
      if (error instanceof VaultHttpError) {
        return sendVaultError(res, error);
      }
      const isDev = process.env.NODE_ENV !== 'production';
      if (isDev) console.error('Gemini TTS error:', error);
      const classified = classifyGeminiApiError(error, resolvedKeySource);
      return res.status(classified.statusCode).json({
        error: classified.code === 'AI_REQUEST_FAILED' && isDev && error?.message ? error.message : classified.messageAr,
        code: classified.code,
        keySource: resolvedKeySource,
      });
    }
  });

  // 2a. Multimodal Glassware Identification Endpoint (Text + Image Upload)
  app.post('/api/gemini/glassware-identify', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    let resolvedKeySource: 'personal' | 'shared' = 'shared';
    try {
      const preferPersonalKey = Boolean(req.body?.preferPersonalKey);
      const encryptedEnvelope = req.body?.encryptedEnvelope;
      const resolvedKey = await resolveGeminiKeyForUser(req.user?.uid, {
        preferPersonalKey,
        encryptedEnvelope,
      });
      resolvedKeySource = resolvedKey.keySource;
      const apiKey = resolvedKey.apiKey;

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
          res.setHeader('X-AI-Key-Source', resolvedKeySource);
          if (resolvedKey.vaultDecryptFailed) {
            res.setHeader('X-AI-Vault-Reset-Needed', '1');
          }
          return res.status(200).json(parsed);
        } catch (err: any) {
          lastError = err;
          const classified = classifyGeminiApiError(err, resolvedKeySource);
          if (classified.code === 'USER_KEY_INVALID' || classified.code === 'SHARED_KEY_INVALID') {
            break;
          }
          if (classified.code === 'AI_SERVICE_BUSY' || classified.code === 'KEY_QUOTA_EXCEEDED') {
            await new Promise(resolve => setTimeout(resolve, 600));
            continue;
          }
          break;
        }
      }

      throw lastError;
    } catch (error: any) {
      if (error instanceof VaultHttpError) {
        return sendVaultError(res, error);
      }
      const isDev = process.env.NODE_ENV !== 'production';
      if (isDev) console.error('Glassware identify error:', error);
      const classified = classifyGeminiApiError(error, resolvedKeySource);
      return res.status(classified.statusCode).json({
        error: classified.code === 'AI_REQUEST_FAILED' && isDev && error?.message ? error.message : classified.messageAr,
        code: classified.code,
        keySource: resolvedKeySource,
      });
    }
  });

  // 2a-web. Real Web Glassware Image Search + SSRF-Safe External Image Proxy Fetch
  const WEB_SEARCH_HEADERS = {
    'User-Agent': 'LabEducationDZ/1.0 (https://lab-education.dz; laboratory catalog image curation)',
    Accept: 'application/json',
  };

  async function assertPublicDnsResolution(urlObj: URL): Promise<void> {
    const host = urlObj.hostname.replace(/^\[|\]$/g, '');
    if (isBlockedIpOrHost(host)) {
      throw new Error('لا يمكن الاتصال بعناوين محلية أو خاصة لأسباب أمنية.');
    }
    const isLiteralIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':');
    if (isLiteralIp) return;

    const lookedUp = await dns.lookup(host, { all: true });
    if (!lookedUp || lookedUp.length === 0) {
      throw new Error('تعذر حل اسم النطاق الخاص بالصورة.');
    }
    for (const entry of lookedUp) {
      if (isBlockedIpOrHost(entry.address)) {
        throw new Error('عنوان الخادم الهدف غير مسموح به لأسباب أمنية.');
      }
    }
  }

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
      const data: any = await resp.json().catch(() => null);
      const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
      const out: WebImageSearchResult[] = [];
      for (const page of pages as any[]) {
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
      const data: any = await resp.json().catch(() => null);
      const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
      const out: WebImageSearchResult[] = [];
      for (const page of pages as any[]) {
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
      const data: any = await resp.json().catch(() => null);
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

  app.post('/api/glassware/web-image-search', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 240) : '';
      const designationFr = typeof req.body?.designationFr === 'string' ? req.body.designationFr.trim().slice(0, 240) : '';
      const useAiExpansion = req.body?.useAiExpansion !== false;

      if (!rawQuery && !designationFr) {
        return res.status(400).json({ error: 'يرجى كتابة اسم الأداة الزجاجية أو وصفها للبحث على الويب.' });
      }

      const deterministicQueries = expandGlasswareWebSearchQueries(rawQuery, designationFr);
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
            const aiResp = await Promise.race([
              ai.models.generateContent({
                model: 'gemini-4-hydrogen',
                contents: `Translate and refine this laboratory glassware query into concise English/French scientific image search keywords suitable for Wikimedia Commons and Wikipedia.\nInput query: "${rawQuery}"\nFrench hint: "${designationFr}"\nReturn JSON with: englishQueries (array of 2 concise search strings focusing on the apparatus itself), labelAr (clean Arabic name), labelFr (accurate French name).`,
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
              const parsed = JSON.parse(rawText);
              if (Array.isArray(parsed?.englishQueries)) {
                aiSearchQueries = parsed.englishQueries
                  .map((s: any) => String(s || '').trim())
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
    } catch (error: any) {
      const isDev = process.env.NODE_ENV !== 'production';
      if (isDev) console.error('Web image search error:', error);
      return res.status(500).json({
        error: 'حدث خطأ أثناء البحث عن الصور على الويب. يرجى المحاولة مجدداً.',
      });
    }
  });

  app.post('/api/glassware/fetch-web-image', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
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
    } catch (error: any) {
      const msg = error?.message && /[\u0600-\u06FF]/.test(error.message)
        ? error.message
        : 'تعذر جلب الصورة من الويب بأمان. جرب اختيار نتيجة أخرى أو رفع الصورة من جهازك.';
      return res.status(400).json({ error: msg });
    }
  });

  // 2a-pdf. SSRF-Safe External PDF Proxy for CORS-blocked Arabic/Official Legislation PDFs
  app.post('/api/pdf-proxy', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      let currentUrl = validateSafeExternalPdfUrl(rawUrl);

      const MAX_REDIRECTS = 3;
      const MAX_BYTES = 25 * 1024 * 1024; // 25 MB
      let finalResponse: globalThis.Response | null = null;

      for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
        await assertPublicDnsResolution(currentUrl);
        const resp = await fetch(currentUrl.toString(), {
          method: 'GET',
          redirect: 'manual',
          signal: AbortSignal.timeout(15_000),
          headers: {
            'User-Agent': 'LabEducationDZ/1.0 (https://lab-education.dz)',
            Accept: 'application/pdf,application/x-pdf,application/octet-stream,image/jpeg,image/png,image/webp;q=0.8,*/*;q=0.1',
          },
        });

        if (resp.status >= 300 && resp.status < 400) {
          const locationHeader = resp.headers.get('location');
          if (!locationHeader || hop === MAX_REDIRECTS) {
            return res.status(400).json({ error: 'تجاوز رابط الملف عدد التحويلات المسموح بها.' });
          }
          const redirected = new URL(locationHeader, currentUrl);
          currentUrl = validateSafeExternalPdfUrl(redirected.toString());
          continue;
        }

        finalResponse = resp;
        break;
      }

      if (!finalResponse || !finalResponse.ok) {
        return res.status(400).json({ error: 'تعذر تحميل الوثيقة من الرابط الخارجي.' });
      }

      const contentLength = Number(finalResponse.headers.get('content-length') || 0);
      if (contentLength > MAX_BYTES) {
        return res.status(400).json({ error: 'حجم الملف يتجاوز الحد الأقصى المسموح به (25 MB).' });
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
              return res.status(400).json({ error: 'حجم الملف يتجاوز الحد الأقصى المسموح به (25 MB).' });
            }
            chunks.push(value);
          }
        }
      } else {
        const ab = await finalResponse.arrayBuffer();
        if (ab.byteLength > MAX_BYTES) {
          return res.status(400).json({ error: 'حجم الملف يتجاوز الحد الأقصى المسموح به (25 MB).' });
        }
        chunks.push(new Uint8Array(ab));
        totalSize = ab.byteLength;
      }

      if (totalSize === 0) {
        return res.status(400).json({ error: 'الملف المستلم من الرابط الخارجي فارغ.' });
      }

      const buffer = Buffer.concat(chunks.map((c) => Buffer.from(c)));
      const rawMime = (finalResponse.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      const isPdfMagic = hasPdfMagicHeader(new Uint8Array(buffer.subarray(0, 1024)));
      const isAllowedImage = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'].includes(rawMime);

      if (!isPdfMagic && !isAllowedImage) {
        return res.status(400).json({
          error: 'المصدر الخارجي لا يعيد ملف PDF صالحاً (قد يتطلب مصادقة أو رابط تحميل مباشر).',
        });
      }

      const outMime = isPdfMagic
        ? 'application/pdf'
        : rawMime === 'image/jpg'
          ? 'image/jpeg'
          : rawMime;

      res.setHeader('Content-Type', outMime);
      res.setHeader('Content-Length', String(buffer.byteLength));
      res.setHeader('Cache-Control', 'private, max-age=300');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).send(buffer);
    } catch (error: any) {
      const msg = error?.message && /[\u0600-\u06FF]/.test(error.message)
        ? error.message
        : 'تعذر جلب ملف PDF من المصدر الخارجي عبر الخادم.';
      return res.status(400).json({ error: msg });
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


  // 3. School Directory Endpoints (Lightweight subset delivery)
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

  // 4. Vite dev middleware أو static في الإنتاج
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
