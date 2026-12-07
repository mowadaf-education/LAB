import { Router, Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import { requireAuth, AuthRequest } from '../middleware/auth.ts';
import { userGeminiLimiter } from '../middleware/rateLimit.ts';
import { classifyGeminiApiError } from '../lib/aiKeyCrypto.ts';
import { resolveGeminiKeyForUser, VaultHttpError } from '../lib/userAiKeyVault.ts';
import { sendVaultError } from './aiKeyRoutes.ts';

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

export function createGeminiRouter(): Router {
  const router = Router();

  router.post('/api/gemini', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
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

      let model: string | undefined = typeof req.body?.model === 'string' ? req.body.model : undefined;
      const contents = req.body?.contents;
      const config = req.body?.config as Record<string, unknown> | undefined;

      if (!contents) {
        return res.status(400).json({ error: 'Missing contents field.' });
      }

      const contentStr = typeof contents === 'string' ? contents : JSON.stringify(contents);
      const maxLen = contentStr.includes('inlineData') ? 4_000_000 : 25_000;
      if (contentStr.length > maxLen) {
        return res.status(400).json({ error: 'حجم الطلب يتجاوز الحد المسموح به.' });
      }

      const ALLOWED_MODELS = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
      if (!model || !ALLOWED_MODELS.includes(model)) {
        model = 'gemini-4-hydrogen';
      }

      const safeConfig: Record<string, unknown> | undefined =
        config && typeof config === 'object' && !Array.isArray(config)
          ? (['systemInstruction', 'maxOutputTokens', 'responseMimeType', 'responseSchema', 'thinkingConfig'] as const).reduce(
              (acc, key) => {
                if (config[key] !== undefined) acc[key] = config[key];
                return acc;
              },
              {} as Record<string, unknown>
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

      const modelsToTry = Array.from(new Set([model, 'gemini-4-hydrogen', 'gemini-3.1-flash-lite']));
      let lastError: unknown = null;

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
        } catch (err: unknown) {
          lastError = err;
          const classified = classifyGeminiApiError(err, resolvedKeySource);
          if (classified.code === 'USER_KEY_INVALID' || classified.code === 'SHARED_KEY_INVALID') {
            break;
          }
          const isDemandError = classified.code === 'AI_SERVICE_BUSY' || classified.code === 'KEY_QUOTA_EXCEEDED';
          if (isDemandError) {
            console.warn(`Model ${currentModel} returned 503/429, trying fallback model...`);
            await new Promise((resolve) => setTimeout(resolve, 600));
            continue;
          }
          break;
        }
      }

      throw lastError;
    } catch (error: unknown) {
      if (error instanceof VaultHttpError) {
        return sendVaultError(res, error);
      }
      const isDev = process.env.NODE_ENV !== 'production';
      if (isDev) console.error('Gemini error:', error);
      const classified = classifyGeminiApiError(error, resolvedKeySource);
      const errorMsg = error instanceof Error ? error.message : undefined;
      return res.status(classified.statusCode).json({
        error: classified.code === 'AI_REQUEST_FAILED' && isDev && errorMsg ? errorMsg : classified.messageAr,
        code: classified.code,
        keySource: resolvedKeySource,
      });
    }
  });

  router.post('/api/gemini/transcribe', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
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
      const languageHint =
        typeof req.body?.languageHint === 'string' ? req.body.languageHint.trim().slice(0, 120) : 'Arabic or French';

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
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            { inlineData: { mimeType: safeMimeType, data: rawAudioBase64 } },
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
    } catch (error: unknown) {
      if (error instanceof VaultHttpError) {
        return sendVaultError(res, error);
      }
      const isDev = process.env.NODE_ENV !== 'production';
      if (isDev) console.error('Gemini transcribe error:', error);
      const classified = classifyGeminiApiError(error, resolvedKeySource);
      const errorMsg = error instanceof Error ? error.message : undefined;
      return res.status(classified.statusCode).json({
        error: classified.code === 'AI_REQUEST_FAILED' && isDev && errorMsg ? errorMsg : classified.messageAr,
        code: classified.code,
        keySource: resolvedKeySource,
      });
    }
  });

  router.post('/api/gemini/tts', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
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

      const ttsAi = new GoogleGenAI({
        apiKey,
        apiVersion: 'v1beta',
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: safeText,
                speechMetadata: { style: styleHint },
              } as Record<string, unknown>,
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
    } catch (error: unknown) {
      if (error instanceof VaultHttpError) {
        return sendVaultError(res, error);
      }
      const isDev = process.env.NODE_ENV !== 'production';
      if (isDev) console.error('Gemini TTS error:', error);
      const classified = classifyGeminiApiError(error, resolvedKeySource);
      const errorMsg = error instanceof Error ? error.message : undefined;
      return res.status(classified.statusCode).json({
        error: classified.code === 'AI_REQUEST_FAILED' && isDev && errorMsg ? errorMsg : classified.messageAr,
        code: classified.code,
        keySource: resolvedKeySource,
      });
    }
  });

  router.post('/api/gemini/glassware-identify', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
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
      const catalogSummary = Array.isArray(req.body?.catalogSummary) ? req.body.catalogSummary.slice(0, 80) : [];

      if (!rawQuery && !rawImageBase64) {
        return res.status(400).json({ error: 'يرجى رفع صورة الزجاجية أو كتابة تسميتها على الأقل.' });
      }
      if (rawImageBase64.length > 3_500_000) {
        return res.status(400).json({ error: 'حجم الصورة كبير جداً. يرجى اختيار صورة أصغر.' });
      }

      const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
      const safeMimeType = ALLOWED_MIME_TYPES.includes(rawMimeType) ? rawMimeType : 'image/jpeg';

      const compactCatalogHint = catalogSummary
        .map((c: Record<string, unknown>) => `${String(c.id || '')}: ${String(c.nameAr || '')} (${String(c.designationFr || '')}) [img:${String(c.imageKey || '')}]`)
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

      const parts: Array<Record<string, unknown>> = [{ text: promptText }];
      if (rawImageBase64) {
        parts.push({ inlineData: { mimeType: safeMimeType, data: rawImageBase64 } });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const candidateModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
      let lastError: unknown = null;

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
        } catch (err: unknown) {
          lastError = err;
          const classified = classifyGeminiApiError(err, resolvedKeySource);
          if (classified.code === 'USER_KEY_INVALID' || classified.code === 'SHARED_KEY_INVALID') {
            break;
          }
          if (classified.code === 'AI_SERVICE_BUSY' || classified.code === 'KEY_QUOTA_EXCEEDED') {
            await new Promise((resolve) => setTimeout(resolve, 600));
            continue;
          }
          break;
        }
      }

      throw lastError;
    } catch (error: unknown) {
      if (error instanceof VaultHttpError) {
        return sendVaultError(res, error);
      }
      const isDev = process.env.NODE_ENV !== 'production';
      if (isDev) console.error('Glassware identify error:', error);
      const classified = classifyGeminiApiError(error, resolvedKeySource);
      const errorMsg = error instanceof Error ? error.message : undefined;
      return res.status(classified.statusCode).json({
        error: classified.code === 'AI_REQUEST_FAILED' && isDev && errorMsg ? errorMsg : classified.messageAr,
        code: classified.code,
        keySource: resolvedKeySource,
      });
    }
  });

  router.post('/api/admin/ai-insights', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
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
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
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
              riskLevel: { type: Type.STRING, enum: ['nominal', 'elevated', 'critical'] },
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
    } catch (error: unknown) {
      const anyErr = error as { status?: number | string; code?: number | string; message?: string } | null;
      const statusCode = Number(anyErr?.status || anyErr?.code) || 500;
      const safeStatus = statusCode >= 400 && statusCode < 600 ? statusCode : 500;
      return res.status(safeStatus).json({
        error: anyErr?.message || 'تعذر توليد التحليل الذكي من الخادم.',
      });
    }
  });

  return router;
}
