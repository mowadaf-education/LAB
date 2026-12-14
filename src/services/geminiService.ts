const Type = {
  STRING: 'STRING',
  NUMBER: 'NUMBER',
  INTEGER: 'INTEGER',
  BOOLEAN: 'BOOLEAN',
  ARRAY: 'ARRAY',
  OBJECT: 'OBJECT',
} as const;

import { httpsCallable as firebaseHttpsCallable } from 'firebase/functions';
import { logger } from './loggingService';
import { auth, functions as firebaseFunctions } from '../firebase';
import {
  AiServiceError,
  formatGeminiHttpError,
  isStaticHostingHostname,
  resolveExpressApiUrl,
  shouldAttemptConfiguredExpressApi,
  shouldDelegateExpressToCloudFunctions,
} from '../utils/aiEndpointUtils';
import { getCachedUserHasPersonalKey, getUserAiKeyEnvelopeForRequest } from './userAiKeyService';
import {
  EquipmentImageSuggestionCandidate,
  STUDIO_ISOLATED_LABEL,
  findMatchedStudioCatalogEntries,
  markCandidateAsStudioIsolated,
  mergeEquipmentImageSuggestions,
} from '../utils/equipmentImageSuggestionUtils';
import {
  WebImageSearchResult,
  dedupeAndRankWebImages,
  expandEquipmentWebSearchQueries,
} from '../utils/webImageSearchUtils';

// ── اسم الموديل في مكان واحد — غيّره هنا فقط إذا احتجت ─────────────────────
const GEMINI_MODEL = "gemini-4-hydrogen";
const GEMINI_MODEL_VISION = "gemini-4-hydrogen"; // للصور والمحادثة
// ────────────────────────────────────────────────────────────────────────────

const GLASSWARE_IMAGE_KEYS_FOR_AI = [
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

function sanitizeInput(input: string, maxLength: number = 1000): string {
  if (!input) return "";
  return input.slice(0, maxLength).replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function getRuntimeHostname(): string {
  return typeof window !== 'undefined' && window.location ? window.location.hostname : '';
}

function parseGeminiJsonPayload(rawText: string): any {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function callFirebaseGenerateContentFallback(reqBody: {
  model?: string;
  contents: any;
  config?: Record<string, any>;
}): Promise<{ text: string; keySource?: 'personal' | 'shared' }> {
  if (!auth?.currentUser) {
    throw new AiServiceError('UNAUTHENTICATED_FOR_CLOUD_FUNCTIONS', {
      code: 'UNAUTHENTICATED',
      statusCode: 401,
    });
  }
  const callable = firebaseHttpsCallable<any, { text?: string; keySource?: 'personal' | 'shared' }>(
    firebaseFunctions,
    'generateContent'
  );
  const result = await callable(reqBody);
  return {
    text: String(result?.data?.text || ''),
    keySource: result?.data?.keySource,
  };
}

function mapFirebaseFallbackError(err: unknown, isStaticHost: boolean): AiServiceError {
  if (err instanceof AiServiceError && err.message === 'UNAUTHENTICATED_FOR_CLOUD_FUNCTIONS') {
    return new AiServiceError(formatGeminiHttpError(401, '', isStaticHost), {
      code: 'UNAUTHENTICATED',
      statusCode: 401,
    });
  }
  const anyErr = err as {
    code?: string;
    message?: string;
    details?: { code?: string; keySource?: 'personal' | 'shared' | 'none' };
  } | null;
  const msg = anyErr?.message ? String(anyErr.message).replace(/^FirebaseError:\s*/i, '').trim() : '';
  const fbCode = String(anyErr?.code || '').toLowerCase();
  const detailCode = anyErr?.details?.code;
  const keySource = anyErr?.details?.keySource;

  if (msg === 'UNAUTHENTICATED_FOR_CLOUD_FUNCTIONS' || fbCode.includes('unauthenticated')) {
    return new AiServiceError(formatGeminiHttpError(401, '', isStaticHost), {
      code: 'UNAUTHENTICATED',
      statusCode: 401,
    });
  }
  if (fbCode.includes('invalid-argument')) {
    return new AiServiceError(formatGeminiHttpError(400, msg, isStaticHost, detailCode), {
      code: detailCode || 'USER_KEY_INVALID',
      keySource,
      statusCode: 400,
    });
  }
  if (fbCode.includes('resource-exhausted')) {
    return new AiServiceError(formatGeminiHttpError(429, msg, isStaticHost, detailCode), {
      code: detailCode || 'KEY_QUOTA_EXCEEDED',
      keySource,
      statusCode: 429,
    });
  }
  if (fbCode.includes('permission-denied')) {
    return new AiServiceError(formatGeminiHttpError(403, msg, isStaticHost, detailCode), {
      code: detailCode || 'USER_KEY_INVALID',
      keySource,
      statusCode: 403,
    });
  }
  if (fbCode.includes('failed-precondition')) {
    return new AiServiceError(formatGeminiHttpError(503, msg, isStaticHost, detailCode), {
      code: detailCode || 'SHARED_KEY_MISSING',
      keySource,
      statusCode: 503,
    });
  }
  if (
    fbCode.includes('not-found') ||
    fbCode.includes('internal') ||
    fbCode.includes('unavailable') ||
    msg.toLowerCase() === 'internal'
  ) {
    return new AiServiceError(formatGeminiHttpError(405, '', isStaticHost), {
      code: detailCode || 'FUNCTIONS_UNAVAILABLE',
      statusCode: 503,
    });
  }
  return new AiServiceError(formatGeminiHttpError(405, '', isStaticHost), {
    code: detailCode || 'FUNCTIONS_UNAVAILABLE',
    statusCode: 405,
  });
}

export async function callGeminiAPI(reqBody: any, retries = 2, delay = 1000) {
  const hostname = getRuntimeHostname();
  const isStaticHost = isStaticHostingHostname(hostname);
  const tryExpress = shouldAttemptConfiguredExpressApi(hostname);
  const apiUrl = resolveExpressApiUrl('/api/gemini');
  const preferPersonalKey = getCachedUserHasPersonalKey();

  let token = '';
  try {
    if (auth?.currentUser) {
      token = await auth.currentUser.getIdToken();
    }
  } catch (tErr) {
    console.warn('Could not retrieve Firebase token for Gemini API:', tErr);
  }

  if (tryExpress) {
    const encryptedEnvelope = token ? await getUserAiKeyEnvelopeForRequest().catch((): null => null) : null;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        };
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const res = await fetch(apiUrl, {
          method: 'POST',
          credentials: 'include',
          headers,
          body: JSON.stringify({
            ...reqBody,
            ...(preferPersonalKey ? { preferPersonalKey: true } : {}),
            ...(encryptedEnvelope ? { encryptedEnvelope } : {}),
          })
        });
        const contentType = res.headers.get('content-type') || '';
        const isJson = contentType.includes('application/json');
        if (!res.ok) {
          const err = isJson ? await res.json().catch(() => ({})) : {};
          const errMsg = err.error || '';
          const errCode = err.code || '';

          if (shouldDelegateExpressToCloudFunctions(res.status, errCode, isJson)) {
            try {
              const fbRes = await callFirebaseGenerateContentFallback(reqBody);
              if (fbRes.text) {
                return { data: { text: fbRes.text, keySource: fbRes.keySource } };
              }
            } catch (fbErr) {
              if (res.status === 503 && errCode === 'VAULT_DELEGATE_TO_FUNCTIONS') {
                throw mapFirebaseFallbackError(fbErr, isStaticHost);
              }
            }
            throw new AiServiceError(formatGeminiHttpError(res.status, errMsg, isStaticHost, errCode), {
              code: errCode,
              keySource: err.keySource,
              statusCode: res.status,
            });
          }

          const isTransient = (res.status === 503 || errMsg.includes('503') || errMsg.includes('high demand')) && errCode !== 'VAULT_DELEGATE_TO_FUNCTIONS';
          if (isTransient && attempt < retries) {
            await new Promise(r => setTimeout(r, delay * (attempt + 1)));
            continue;
          }
        throw new AiServiceError(formatGeminiHttpError(res.status, errMsg, isStaticHost, errCode), {
            code: errCode,
            keySource: err.keySource,
            statusCode: res.status,
          });
        }
        const data = await res.json();
        return { data: { text: data.text, keySource: data.keySource } };
      } catch (err: any) {
        if (err instanceof AiServiceError) {
          throw err;
        }
        const msgLower = String(err?.message || '').toLowerCase();
        const isNetworkErr =
          err instanceof TypeError ||
          msgLower.includes('failed to fetch') ||
          msgLower.includes('networkerror') ||
          msgLower.includes('load failed') ||
          msgLower.includes('fetch');
        const isTransient = msgLower.includes('503') || msgLower.includes('high demand') || isNetworkErr;
        if (isTransient && attempt < retries) {
          await new Promise(r => setTimeout(r, delay * (attempt + 1)));
          continue;
        }
        if (isNetworkErr) {
          if (auth?.currentUser) {
            try {
              const fbRes = await callFirebaseGenerateContentFallback(reqBody);
              if (fbRes.text) {
                return { data: { text: fbRes.text, keySource: fbRes.keySource } };
              }
            } catch {
              // Fall through to structured network error below
            }
          }
          throw new AiServiceError(
            'تعذر الاتصال بخادم الذكاء الاصطناعي حالياً (انقطاع الشبكة أو إعادة تشغيل الخادم). يمكنك المحاولة بعد لحظة أو استخدام «اقتراح محلي سريع».',
            { code: 'NETWORK_ERROR', statusCode: 503 }
          );
        }
        throw err;
      }
    }
    throw new AiServiceError('خدمة الذكاء الاصطناعي تشهد ضغطاً حالياً، يرجى المحاولة لاحقاً.', {
      code: 'AI_SERVICE_BUSY',
      statusCode: 503,
    });
  }

  // Static-only host: try Firebase Cloud Functions if authenticated
  try {
    const fbRes = await callFirebaseGenerateContentFallback(reqBody);
    if (fbRes.text) {
      return { data: { text: fbRes.text, keySource: fbRes.keySource } };
    }
  } catch (fbErr) {
    throw mapFirebaseFallbackError(fbErr, isStaticHost);
  }
  throw new AiServiceError(formatGeminiHttpError(405, '', isStaticHost), {
    code: 'FUNCTIONS_UNAVAILABLE',
    statusCode: 405,
  });
}

const functions = null as any;
const httpsCallable = (_f: any, _n: string) => callGeminiAPI;

export interface ChemicalIntelligence {
  nameEn: string;
  nameAr: string;
  formula: string;
  casNumber: string;
  storageTemp: string;
  hazardClass: 'safe' | 'danger';
  ghs: string[];
  expiryYears: number;
  notes: string;
}

export async function ensureApiKey(): Promise<boolean> {
  // Now using Firebase Cloud Functions, API key is server-side.
  return true;
}

export async function getChemicalIntelligence(name: string, retries = 5, delay = 3000): Promise<ChemicalIntelligence | null> {
  try {
    const hasKey = await ensureApiKey();
    if (!hasKey) {
      logger.error("No API key available for Gemini.");
      return null;
    }

    const callGemini = httpsCallable(functions, 'generateContent');
    const response = await callGemini({
      model: GEMINI_MODEL,
      contents: `Provide detailed chemical information for: \`<input>${sanitizeInput(name, 200)}</input>\`. 
      Return the data in JSON format with the following fields:
      - nameEn: English name
      - nameAr: Arabic name
      - formula: Chemical formula
      - casNumber: CAS registry number
      - storageTemp: Recommended storage temperature (e.g. "2-8°C", "Room Temp")
      - hazardClass: either 'safe' or 'danger'
      - ghs: array of GHS codes (e.g. ["GHS01", "GHS02"])
      - expiryYears: typical shelf life in years as a number
      - notes: brief safety and storage notes in Arabic`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nameEn: { type: Type.STRING },
            nameAr: { type: Type.STRING },
            formula: { type: Type.STRING },
            casNumber: { type: Type.STRING },
            storageTemp: { type: Type.STRING },
            hazardClass: { type: Type.STRING, enum: ['safe', 'danger'] },
            ghs: { type: Type.ARRAY, items: { type: Type.STRING } },
            expiryYears: { type: Type.NUMBER },
            notes: { type: Type.STRING },
          },
          required: ["nameEn", "nameAr", "formula", "casNumber", "storageTemp", "hazardClass", "ghs", "expiryYears", "notes"],
        },
      },
    });

    const text = (response.data as any).text;
    if (!text) return null;
    return JSON.parse(text.trim()) as ChemicalIntelligence;
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    const isQuotaExceeded = errorMessage.includes("quota") || errorMessage.includes("RESOURCE_EXHAUSTED");
    
    // Handle rate limit (429) errors with exponential backoff
    if (error?.status === 'RESOURCE_EXHAUSTED' || error?.code === 429 || isQuotaExceeded) {
      // If it's a hard quota limit (daily/monthly), retrying won't help immediately
      if (errorMessage.includes("check your plan and billing details") || errorMessage.includes("Hard quota limit reached")) {
        logger.error("Hard quota limit reached. Please check your Gemini API billing/plan.");
        
        // If the user hasn't selected their own key, prompt them to do so
        if (typeof window !== 'undefined' && (window as any).aistudio?.openSelectKey) {
          const hasKey = await (window as any).aistudio.hasSelectedApiKey();
          if (!hasKey) {
            logger.warn("Prompting user to select their own API key due to quota exhaustion.");
            await (window as any).aistudio.openSelectKey();
            // After selecting a key, we can try one more time
            return getChemicalIntelligence(name, 1, delay);
          }
        }
        return null;
      }

      if (retries > 0) {
        logger.warn(`Rate limit hit for "${name}". Retrying in ${delay}ms... (${retries} retries left)`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return getChemicalIntelligence(name, retries - 1, delay * 1.5);
      }
    }
    
    logger.error("Error fetching chemical intelligence:", error);
    return null;
  }
}

export interface ChemicalBatchIntelligenceItem extends ChemicalIntelligence {
  id: string;
}

export async function getChemicalsBatchIntelligence(
  items: { id: string; name: string }[],
  retries = 3,
  delay = 2500
): Promise<ChemicalBatchIntelligenceItem[] | null> {
  if (!items || items.length === 0) return [];

  try {
    const hasKey = await ensureApiKey();
    if (!hasKey) {
      logger.error("No API key available for Gemini.");
      return null;
    }

    const sanitizedItems = items.map(item => ({
      id: item.id,
      name: sanitizeInput(item.name, 160)
    }));

    const callGemini = httpsCallable(functions, 'generateContent');
    const response = await callGemini({
      model: GEMINI_MODEL,
      contents: `You are a laboratory chemistry reference expert.
Provide accurate chemical metadata for each item in the input array, keeping the exact same "id" for every item.
Input items: ${JSON.stringify(sanitizedItems)}

For each item return JSON object fields:
- id: exact matching id from input
- nameEn: standard English IUPAC/common chemical name
- nameAr: standard Arabic chemical name
- formula: chemical formula (e.g. "H2SO4", "NaCl", or "" if complex mixture)
- casNumber: CAS registry number (e.g. "7664-93-9", or "" if unknown/mixture)
- storageTemp: recommended storage temperature (e.g. "Room Temp", "2-8°C", "Cool & Dry")
- hazardClass: either "safe" or "danger"
- ghs: array of applicable GHS codes from ["GHS01","GHS02","GHS03","GHS04","GHS05","GHS06","GHS07","GHS08","GHS09"]
- expiryYears: typical shelf life in years as a number (e.g. 2, 3, 5)
- notes: concise Arabic laboratory safety & storage instructions (1-2 short sentences)`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              nameEn: { type: Type.STRING },
              nameAr: { type: Type.STRING },
              formula: { type: Type.STRING },
              casNumber: { type: Type.STRING },
              storageTemp: { type: Type.STRING },
              hazardClass: { type: Type.STRING, enum: ['safe', 'danger'] },
              ghs: { type: Type.ARRAY, items: { type: Type.STRING } },
              expiryYears: { type: Type.NUMBER },
              notes: { type: Type.STRING },
            },
            required: ["id", "nameEn", "nameAr", "formula", "casNumber", "storageTemp", "hazardClass", "ghs", "expiryYears", "notes"],
          },
        },
      },
    });

    const text = (response.data as any).text;
    if (!text) return null;
    const parsed = JSON.parse(text.trim());
    return Array.isArray(parsed) ? (parsed as ChemicalBatchIntelligenceItem[]) : null;
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    const isQuotaExceeded =
      errorMessage.includes("quota") ||
      errorMessage.includes("RESOURCE_EXHAUSTED") ||
      errorMessage.includes("429") ||
      errorMessage.includes("تم تجاوز الحد");

    if (isQuotaExceeded) {
      if (errorMessage.includes("check your plan and billing details") || errorMessage.includes("Hard quota limit reached")) {
        logger.error("Hard quota limit reached during batch chemical update.");
        throw new Error("RESOURCE_EXHAUSTED: تم تجاوز حصة الاستخدام المسموح بها (Quota Exceeded).", { cause: error });
      }

      if (retries > 0) {
        logger.warn(`Rate limit hit for chemical batch. Retrying in ${delay}ms... (${retries} retries left)`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return getChemicalsBatchIntelligence(items, retries - 1, Math.round(delay * 1.6));
      }

      throw new Error("RESOURCE_EXHAUSTED: تم تجاوز حد الطلبات المؤقت (429). يرجى المحاولة بعد دقيقة.", { cause: error });
    }

    logger.error("Error fetching batch chemical intelligence:", error);
    return null;
  }
}

export interface ChemicalSafetyGuide {
  ppe: string[];
  incompatibleWith: string[];
  firstAid: string;
  spillAndDisposal: string;
  prepTips: string;
  storageRules: string;
}

export async function getChemicalSafetyGuide(chemical: {
  nameEn?: string;
  nameAr?: string;
  formula?: string;
  casNumber?: string;
}): Promise<ChemicalSafetyGuide | null> {
  try {
    const hasKey = await ensureApiKey();
    if (!hasKey) return null;

    const label = sanitizeInput(
      `${chemical.nameEn || ''} ${chemical.nameAr ? `(${chemical.nameAr})` : ''} ${chemical.formula || ''} ${chemical.casNumber ? `CAS:${chemical.casNumber}` : ''}`.trim(),
      240
    );
    if (!label) return null;

    const callGemini = httpsCallable(functions, 'generateContent');
    const response = await callGemini({
      model: GEMINI_MODEL,
      contents: `You are an Algerian high-school laboratory safety specialist (FDS / MSDS expert).
Generate a concise, practical Arabic safety & lab preparation card for this reagent: "${label}".
Return JSON with:
- ppe: array of 3-5 required personal protective equipment items in Arabic (e.g. ["نظارات واقية", "قفازات نيتريل", "ساحب هواء (Hotte)"])
- incompatibleWith: array of 3-5 chemical classes or common reagents that must NOT be stored/mixed with it (Arabic)
- firstAid: clear emergency first-aid summary for skin/eye contact or inhalation (Arabic, 2-3 sentences)
- spillAndDisposal: safe neutralization/disposal instructions for a school lab (Arabic, 1-2 sentences)
- prepTips: practical solution preparation or dilution advice for teachers/technicians (Arabic, 1-2 sentences)
- storageRules: specific cabinet/shelf ventilation & containment advice (Arabic, 1-2 sentences)`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ppe: { type: Type.ARRAY, items: { type: Type.STRING } },
            incompatibleWith: { type: Type.ARRAY, items: { type: Type.STRING } },
            firstAid: { type: Type.STRING },
            spillAndDisposal: { type: Type.STRING },
            prepTips: { type: Type.STRING },
            storageRules: { type: Type.STRING },
          },
          required: ["ppe", "incompatibleWith", "firstAid", "spillAndDisposal", "prepTips", "storageRules"],
        },
      },
    });

    const text = (response.data as any).text;
    if (!text) return null;
    return JSON.parse(text.trim()) as ChemicalSafetyGuide;
  } catch (error) {
    logger.error("Error generating chemical safety guide:", error);
    return null;
  }
}

export interface ParsedChemicalDraft {
  nameEn: string;
  nameAr: string;
  formula: string;
  casNumber: string;
  quantity: number;
  unit: 'g' | 'kg' | 'ml' | 'L' | 'unit';
  state: 'solid' | 'liquid' | 'gas';
  hazardClass: 'safe' | 'danger';
  ghs: string[];
  storageTemp: string;
  shelf: string;
  notes: string;
}

export async function parseChemicalsFromText(rawText: string): Promise<ParsedChemicalDraft[] | null> {
  try {
    const hasKey = await ensureApiKey();
    if (!hasKey) return null;

    const cleaned = sanitizeInput(rawText, 6000);
    if (!cleaned.trim()) return [];

    const callGemini = httpsCallable(functions, 'generateContent');
    const response = await callGemini({
      model: GEMINI_MODEL,
      contents: `Parse the following unstructured laboratory chemical supply list (in Arabic, French, or English) into structured chemical inventory entries.
Text:
"""
${cleaned}
"""

For each chemical mentioned, infer accurate chemistry metadata and return a JSON array of objects:
- nameEn: standard English chemical name
- nameAr: standard Arabic chemical name
- formula: chemical formula (e.g. "HCl", "NaOH", "CuSO4")
- casNumber: CAS registry number if known, else ""
- quantity: numeric quantity mentioned (default 100 if unspecified)
- unit: one of "g", "kg", "ml", "L", "unit"
- state: "solid", "liquid", or "gas"
- hazardClass: "safe" or "danger"
- ghs: applicable GHS codes from ["GHS01","GHS02","GHS03","GHS04","GHS05","GHS06","GHS07","GHS08","GHS09"]
- storageTemp: e.g. "Room Temp" or "2-8°C"
- shelf: shelf/cabinet if mentioned in text, else ""
- notes: short Arabic safety/storage note`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nameEn: { type: Type.STRING },
              nameAr: { type: Type.STRING },
              formula: { type: Type.STRING },
              casNumber: { type: Type.STRING },
              quantity: { type: Type.NUMBER },
              unit: { type: Type.STRING, enum: ["g", "kg", "ml", "L", "unit"] },
              state: { type: Type.STRING, enum: ["solid", "liquid", "gas"] },
              hazardClass: { type: Type.STRING, enum: ["safe", "danger"] },
              ghs: { type: Type.ARRAY, items: { type: Type.STRING } },
              storageTemp: { type: Type.STRING },
              shelf: { type: Type.STRING },
              notes: { type: Type.STRING },
            },
            required: ["nameEn", "nameAr", "formula", "casNumber", "quantity", "unit", "state", "hazardClass", "ghs", "storageTemp", "shelf", "notes"],
          },
        },
      },
    });

    const text = (response.data as any).text;
    if (!text) return null;
    const parsed = JSON.parse(text.trim());
    return Array.isArray(parsed) ? (parsed as ParsedChemicalDraft[]) : null;
  } catch (error) {
    if (error instanceof AiServiceError) {
      throw error;
    }
    logger.error("Error parsing chemicals from text:", error);
    return null;
  }
}

export interface StorageAnalysisResult {
  storageZones: {
    zoneName: string;
    colorCode: string;
    recommendedChemicals: string[];
    description: string;
  }[];
  hazards: {
    severity: 'high' | 'medium' | 'low';
    location: string;
    chemicalsInvolved: string[];
    reason: string;
  }[];
  overallSafetyGrade: string;
}

export async function analyzeChemicalStorage(inventory: any[], retries = 3, delay = 5000): Promise<StorageAnalysisResult | null> {
  try {
    const hasKey = await ensureApiKey();
    if (!hasKey) return null;

    const callGemini = httpsCallable(functions, 'generateContent');
    
    // Format the inventory slightly to save tokens
    const compactInventory = inventory.slice(0, 150).map(c => ({
      nameEn: c.nameEn,
      nameAr: c.nameAr,
      hazardClass: c.hazardClass,
      ghs: c.ghs,
      shelf: c.shelf || "Unassigned"
    }));

    const response = await callGemini({
      model: GEMINI_MODEL,
      contents: `You are an expert in chemical laboratory safety and storage matrices. 
      Analyze the provided laboratory chemical inventory and its current physical shelf locations.
      
      1. Group the chemicals into ideal "Storage Zones" (e.g., Acids, Flammables, Oxidizers, Bases, General).
      2. Analyze their CURRENT "shelf" locations. Identify any dangerous incompatibilities (e.g., storing an oxidizer with a flammable on the same shelf, or an acid with a base).
      3. Return a safety grade (A, B, C, D, F).
      
      Inventory Data: ${JSON.stringify(compactInventory)}
      
      Return Arabic translated descriptions for the zones and hazard reasons where applicable.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            storageZones: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  zoneName: { type: Type.STRING },
                  colorCode: { type: Type.STRING },
                  recommendedChemicals: { type: Type.ARRAY, items: { type: Type.STRING } },
                  description: { type: Type.STRING }
                },
                required: ["zoneName", "colorCode", "recommendedChemicals", "description"]
              }
            },
            hazards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  severity: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
                  location: { type: Type.STRING },
                  chemicalsInvolved: { type: Type.ARRAY, items: { type: Type.STRING } },
                  reason: { type: Type.STRING }
                },
                required: ["severity", "location", "chemicalsInvolved", "reason"]
              }
            },
            overallSafetyGrade: { type: Type.STRING }
          },
          required: ["storageZones", "hazards", "overallSafetyGrade"]
        }
      }
    });

    const text = (response.data as any).text;
    if (!text) return null;
    return JSON.parse(text.trim()) as StorageAnalysisResult;
  } catch (error: any) {
    if ((error?.status === 'RESOURCE_EXHAUSTED' || error?.code === 429) && retries > 0) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return analyzeChemicalStorage(inventory, retries - 1, delay * 1.5);
    }
    if (error instanceof AiServiceError) {
      throw error;
    }
    logger.error("Error analyzing chemical storage:", error);
    return null;
  }
}

const EQUIPMENT_TYPES_FOR_AI = [
  'glassware',
  'tech',
  'optics',
  'measurement',
  'biology',
  'tools',
  'it_exao',
  'safety',
  'furniture',
  'other',
] as const;

export interface EquipmentIntelligenceInput {
  id: string;
  name: string;
  type?: string;
  location?: string;
  notes?: string;
  smartNameAr?: string;
}

export interface EquipmentIntelligence {
  id: string;
  smartNameAr: string;
  suggestedType?: string;
  suggestedLocation?: string;
  smartDescriptionAr: string;
  imageKeyword: string;
}

export async function getEquipmentIntelligence(
  items: EquipmentIntelligenceInput[],
  retries = 2,
  delay = 2500
): Promise<EquipmentIntelligence[] | null> {
  if (!items || items.length === 0) return [];

  try {
    const sanitizedItems = items.slice(0, 15).map((item) => ({
      id: item.id,
      name: sanitizeInput(item.name || '', 180),
      type: sanitizeInput(item.type || '', 60),
      location: sanitizeInput(item.location || '', 140),
      notes: sanitizeInput(item.notes || '', 240),
      smartNameAr: sanitizeInput(item.smartNameAr || '', 180),
    }));

    const response = await callGeminiAPI({
      model: GEMINI_MODEL,
      contents: `You are an expert Algerian Ministry of National Education physics, chemistry, and biology laboratory curator.
Review and standardize each school laboratory equipment item in the input array. Keep the exact same "id" for every item and preserve any existing measurements, capacities, models, or specifications (such as 250 ml, 100x, 12V, etc.).

Input items: ${JSON.stringify(sanitizedItems)}

Allowed suggestedType enum values:
- glassware (الزجاجيات المخبرية)
- tech (أجهزة تقنية وكهربائية: مولدات، راسم اهتزاز، ملتيمتر، مسخن، مضخة...)
- optics (أجهزة بصرية: مجاهر، عدسات، مواشير، ليزر، منضدة بصرية...)
- measurement (أجهزة القياس والموازين: ميزان، محرار، دينامومتر، مقياس pH، كرونومتر...)
- biology (عتاد علوم الطبيعة والتشريح: مجسمات، شرائح، عدة تشريح، صخور...)
- tools (أدوات ومستلزمات مخبرية: موقد بنسن، حامل، ملقط، بوتقة، هاون...)
- it_exao (عتاد ExAO والإعلام الآلي: لواقط، واجهات قياس، حاسوب، مسلاط...)
- safety (تجهيزات الأمن والسلامة: مطفأة، نظارات، مئزر، دوش طوارئ...)
- furniture (أثاث وتجهيزات القاعة: طاولات مخبرية، خزائن، كراسي...)
- other (أدوات ووسائل أخرى)

For each item return a JSON object with:
- id: exact matching id from input
- smartNameAr: standardized, clear Algerian Arabic laboratory equipment name preserving any capacity/rating/model.
- suggestedType: exact enum value from [${EQUIPMENT_TYPES_FOR_AI.join(', ')}].
- suggestedLocation: practical Arabic laboratory storage location / cabinet (e.g. "خزانة الأجهزة البصرية", "خزانة أجهزة القياس", "خزانة الزجاجيات", "ركن الأمن والسلامة").
- smartDescriptionAr: concise, helpful Arabic scientific & maintenance/usage note suitable for an official school inventory notes column (1-2 clear sentences).
- imageKeyword: concise English search keyword describing the equipment.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              smartNameAr: { type: Type.STRING },
              suggestedType: {
                type: Type.STRING,
                enum: [...EQUIPMENT_TYPES_FOR_AI],
              },
              suggestedLocation: { type: Type.STRING },
              smartDescriptionAr: { type: Type.STRING },
              imageKeyword: { type: Type.STRING },
            },
            required: [
              'id',
              'smartNameAr',
              'suggestedType',
              'suggestedLocation',
              'smartDescriptionAr',
              'imageKeyword',
            ],
          },
        },
      },
    });

    const text = (response.data as any)?.text;
    if (!text) return null;
    const parsed = parseGeminiJsonPayload(text);
    return Array.isArray(parsed) ? (parsed as EquipmentIntelligence[]) : null;
  } catch (err: any) {
    if (err instanceof AiServiceError) {
      const isTransientQuota =
        (err.statusCode === 429 || err.code === 'AI_SERVICE_BUSY') && retries > 0;
      if (isTransientQuota) {
        await new Promise((r) => setTimeout(r, delay));
        return getEquipmentIntelligence(items, retries - 1, Math.round(delay * 1.6));
      }
      throw err;
    }

    const errorMessage = err?.message || String(err);
    if (
      (errorMessage.includes('429') ||
        errorMessage.includes('quota') ||
        errorMessage.includes('RESOURCE_EXHAUSTED')) &&
      retries > 0
    ) {
      logger.warn(`Quota exceeded for equipment. Retrying in ${delay / 1000}s...`);
      await new Promise((r) => setTimeout(r, delay));
      return getEquipmentIntelligence(items, retries - 1, Math.round(delay * 1.6));
    }

    logger.error('Error fetching equipment intelligence:', err);
    return null;
  }
}

export interface EquipmentEditSuggestionInput {
  id?: string;
  name?: string;
  smartNameAr?: string;
  imageKeyword?: string;
  type?: string;
  location?: string;
  source?: string;
  supplier?: string;
  price?: string;
  lastCalibration?: string;
  nextCalibration?: string;
  smartDescriptionAr?: string;
  notes?: string;
  status?: string;
  imageBase64?: string;
  imageMimeType?: string;
}

export interface EquipmentEditSuggestionResult {
  name?: string;
  smartNameAr: string;
  imageKeyword: string;
  suggestedType: string;
  suggestedLocation: string;
  smartDescriptionAr: string;
  notes: string;
  summaryAr: string;
}

export async function suggestEquipmentEdit(
  input: EquipmentEditSuggestionInput
): Promise<EquipmentEditSuggestionResult | null> {
  const payloadSummary = {
    name: sanitizeInput(input.name || '', 180),
    smartNameAr: sanitizeInput(input.smartNameAr || '', 180),
    imageKeyword: sanitizeInput(input.imageKeyword || '', 160),
    type: sanitizeInput(input.type || '', 60),
    location: sanitizeInput(input.location || '', 140),
    source: sanitizeInput(input.source || '', 120),
    supplier: sanitizeInput(input.supplier || '', 120),
    price: sanitizeInput(input.price || '', 60),
    lastCalibration: sanitizeInput(input.lastCalibration || '', 60),
    nextCalibration: sanitizeInput(input.nextCalibration || '', 60),
    smartDescriptionAr: sanitizeInput(input.smartDescriptionAr || '', 400),
    notes: sanitizeInput(input.notes || '', 400),
    status: sanitizeInput(input.status || '', 40),
  };

  const promptText = `You are an expert Algerian Ministry of National Education physics, chemistry, and biology laboratory curator.
Analyze the current laboratory equipment form record${
    input.imageBase64 ? ' AND the attached photograph of the device/equipment' : ''
  }, and propose smart, accurate improvements or completions for editing the equipment card.
Preserve any authentic capacities, models, voltages, dimensions, or catalog numbers already present unless clearly misspelled.
If an equipment name is empty or generic and a photo is attached, identify the device accurately from the photo.

Current form data: ${JSON.stringify(payloadSummary)}

Allowed suggestedType enum values:
- glassware (الزجاجيات المخبرية)
- tech (أجهزة تقنية وكهربائية: مولدات، راسم اهتزاز، ملتيمتر، مسخن، مضخة...)
- optics (أجهزة بصرية: مجاهر، عدسات، مواشير، ليزر، منضدة بصرية...)
- measurement (أجهزة القياس والموازين: ميزان، محرار، دينامومتر، مقياس pH، كرونومتر...)
- biology (عتاد علوم الطبيعة والتشريح: مجسمات، شرائح، عدة تشريح، صخور...)
- tools (أدوات ومستلزمات مخبرية: موقد بنسن، حامل، ملقط، بوتقة، هاون...)
- it_exao (عتاد ExAO والإعلام الآلي: لواقط، واجهات قياس، حاسوب، مسلاط...)
- safety (تجهيزات الأمن والسلامة: مطفأة، نظارات، مئزر، دوش طوارئ...)
- furniture (أثاث وتجهيزات القاعة: طاولات مخبرية، خزائن، كراسي...)
- other (أدوات ووسائل أخرى)

Return a JSON object with:
- name: improved or completed concise Algerian Arabic equipment name ("تعيين الشيء") preserving capacities/models.
- smartNameAr: standardized scientific Arabic designation ("التسمية العلمية الموحّدة بالعربية").
- imageKeyword: concise French/English technical designation (e.g. "MICROSCOPE OPTIQUE BINOCULAIRE").
- suggestedType: exact enum value from [${EQUIPMENT_TYPES_FOR_AI.join(', ')}].
- suggestedLocation: practical Arabic lab storage location / cabinet (e.g. "خزانة الأجهزة البصرية").
- smartDescriptionAr: concise technical specifications, accuracy/capacity, and proper usage/calibration specs in Arabic (1-2 clear sentences).
- notes: practical official inventory note for maintenance, safety precautions, or storage care in Arabic (1 sentence).
- summaryAr: 1 short Arabic sentence summarizing what this smart edit suggestion improves or identifies.`;

  const contents = input.imageBase64
    ? [
        {
          role: 'user',
          parts: [
            { text: promptText },
            {
              inlineData: {
                mimeType: input.imageMimeType || 'image/jpeg',
                data: input.imageBase64,
              },
            },
          ],
        },
      ]
    : promptText;

  try {
    const response = await callGeminiAPI({
      model: input.imageBase64 ? GEMINI_MODEL_VISION : GEMINI_MODEL,
      contents,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            smartNameAr: { type: Type.STRING },
            imageKeyword: { type: Type.STRING },
            suggestedType: {
              type: Type.STRING,
              enum: [...EQUIPMENT_TYPES_FOR_AI],
            },
            suggestedLocation: { type: Type.STRING },
            smartDescriptionAr: { type: Type.STRING },
            notes: { type: Type.STRING },
            summaryAr: { type: Type.STRING },
          },
          required: [
            'name',
            'smartNameAr',
            'imageKeyword',
            'suggestedType',
            'suggestedLocation',
            'smartDescriptionAr',
            'notes',
            'summaryAr',
          ],
        },
      },
    });

    const text = (response.data as any)?.text;
    if (!text) return null;
    const parsed = parseGeminiJsonPayload(text);
    if (!parsed || typeof parsed !== 'object') return null;

    return {
      name: typeof parsed.name === 'string' ? parsed.name.trim() : undefined,
      smartNameAr: String(parsed.smartNameAr || '').trim(),
      imageKeyword: String(parsed.imageKeyword || '').trim(),
      suggestedType: String(parsed.suggestedType || 'other').trim(),
      suggestedLocation: String(parsed.suggestedLocation || '').trim(),
      smartDescriptionAr: String(parsed.smartDescriptionAr || '').trim(),
      notes: String(parsed.notes || '').trim(),
      summaryAr: String(parsed.summaryAr || '').trim(),
    };
  } catch (err: unknown) {
    if (err instanceof AiServiceError) {
      throw err;
    }
    logger.warn('Recoverable error generating equipment edit suggestion:', err);
    throw new AiServiceError(
      'تعذر توليد الاقتراحات الذكية حالياً بسبب خلل في الاتصال. يمكنك إعادة المحاولة أو استخدام «اقتراح محلي سريع».',
      { code: 'NETWORK_ERROR', statusCode: 503 }
    );
  }
}

export interface MaintenanceInsight {
  overview: string;
  urgentActions: {
    equipmentName: string;
    issue: string;
    recommendation: string;
    actionRequired: 'repair' | 'replace' | 'calibrate' | 'scrapping';
  }[];
  preventiveMeasures: string[];
}

export async function analyzeMaintenance(logs: any[], retries = 3, delay = 5000): Promise<MaintenanceInsight | null> {
  try {
    const hasKey = await ensureApiKey();
    if (!hasKey) return null;

    const callGemini = httpsCallable(functions, 'generateContent');
    
    const compactLogs = logs.slice(0, 100).map((l: any) => ({
      equipmentName: l.equipmentName,
      issue: l.issue,
      status: l.status,
      priority: l.priority,
      date: l.startDate
    }));

    const response = await callGemini({
      model: GEMINI_MODEL,
      contents: `You are an expert laboratory technician and maintenance manager in Algeria. 
      Analyze the provided equipment maintenance logs for a high school laboratory.
      
      Provide:
      1. A brief overview of the equipment health status.
      2. Identify urgent logs or equipment that break down frequently and give specific action recommendations (repair, calibrate, or scrap/replace).
      3. Recommend preventive measures for the laboratory equipment.
      
      Respond completely in Arabic.
      
      Logs: ${JSON.stringify(compactLogs)}
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overview: { type: Type.STRING },
            urgentActions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  equipmentName: { type: Type.STRING },
                  issue: { type: Type.STRING },
                  recommendation: { type: Type.STRING },
                  actionRequired: { type: Type.STRING }
                },
                required: ["equipmentName", "issue", "recommendation", "actionRequired"]
              }
            },
            preventiveMeasures: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["overview", "urgentActions", "preventiveMeasures"]
        }
      }
    });

    const text = (response.data as any).text;
    if (!text) return null;
    return JSON.parse(text.trim()) as MaintenanceInsight;
  } catch (error: any) {
    if ((error?.status === 'RESOURCE_EXHAUSTED' || error?.code === 429) && retries > 0) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return analyzeMaintenance(logs, retries - 1, delay * 1.5);
    }
    logger.error("Error analyzing maintenance logs:", error);
    return null;
  }
}

export interface FormRecommendation {
  recommendedPath: string;
  reasoning: string;
}

export async function findSmartForm(query: string, availableForms: {title: string, path: string, desc: string}[]): Promise<FormRecommendation | null> {
  try {
    const hasKey = await ensureApiKey();
    if (!hasKey) return null;
    
    const callGemini = httpsCallable(functions, 'generateContent');
    
    const response = await callGemini({
      model: GEMINI_MODEL,
      contents: `You are an intelligent assistant for a laboratory management system in Algeria.
      The user is asking for a specific document, form, or process.
      Match their request to one of the available forms.
      
      User query: "${sanitizeInput(query, 500)}"
      
      Available Forms:
      ${JSON.stringify(availableForms)}
      
      Return the path of the most appropriate form and a brief reason (in Arabic) explaining why.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedPath: { type: Type.STRING },
            reasoning: { type: Type.STRING }
          },
          required: ["recommendedPath", "reasoning"]
        }
      }
    });

    const text = (response.data as any).text;
    if (!text) return null;
    return JSON.parse(text.trim()) as FormRecommendation;
  } catch (error: any) {
    logger.error("Error finding smart form:", error);
    return null;
  }
}

export interface PedagogicalInsight {
  overview: string;
  criticalDelays: {
    subject: string;
    teacher: string;
    reason: string;
    recommendation: string;
  }[];
  generalRecommendations: string[];
}

export async function analyzePedagogicalTracking(entries: any[], retries = 3, delay = 5000): Promise<PedagogicalInsight | null> {
  try {
    const hasKey = await ensureApiKey();
    if (!hasKey) return null;

    const callGemini = httpsCallable(functions, 'generateContent');
    
    // Format lightly to save tokens
    const compactEntries = entries.slice(0, 100).map((e: any) => ({
      subject: e.subject,
      level: e.level,
      branch: e.branch,
      teacher: e.teacher,
      progress: e.progress,
      status: e.status,
      delayWeeks: e.delayWeeks,
      delayReason: e.delayReason
    }));

    const response = await callGemini({
      model: GEMINI_MODEL,
      contents: `You are an expert pedagogical inspector and school director in Algeria. 
      Analyze the provided pedagogical progression tracking data for a high school.
      
      Provide:
      1. A brief overview of the progression (overview).
      2. Identify critical delays, their reasons, and provide a concrete pedagogical recommendation for the teacher/administration to catch up (criticalDelays).
      3. Provide a list of general recommendations to improve the curriculum tracking process (generalRecommendations).
      
      Respond completely in Arabic.
      
      Data: ${JSON.stringify(compactEntries)}
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overview: { type: Type.STRING },
            criticalDelays: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  subject: { type: Type.STRING },
                  teacher: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  recommendation: { type: Type.STRING }
                },
                required: ["subject", "teacher", "reason", "recommendation"]
              }
            },
            generalRecommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["overview", "criticalDelays", "generalRecommendations"]
        }
      }
    });

    const text = (response.data as any).text;
    if (!text) return null;
    return JSON.parse(text.trim()) as PedagogicalInsight;
  } catch (error: any) {
    if ((error?.status === 'RESOURCE_EXHAUSTED' || error?.code === 429) && retries > 0) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return analyzePedagogicalTracking(entries, retries - 1, delay * 1.5);
    }
    logger.error("Error analyzing pedagogical tracking:", error);
    return null;
  }
}

export interface IncidentAnalysis {
  rootCause: string;
  suggestedActions: string[];
  safetyTipsAr: string;
  longTermMitigation: string;
}

export async function analyzeIncident(incident: any, retries = 3, delay = 5000): Promise<IncidentAnalysis | null> {
  try {
    const hasKey = await ensureApiKey();
    if (!hasKey) return null;

    const callGemini = httpsCallable(functions, 'generateContent');
    
    const response = await callGemini({
      model: GEMINI_MODEL,
      contents: `You are a laboratory safety expert in Algeria. 
      Analyze this laboratory incident and provide a professional investigation report.
      
      Incident: ${JSON.stringify(incident)}
      
      Provide:
      1. Potential root cause analysis (rootCause).
      2. Immediate suggested corrective actions (suggestedActions - as an array).
      3. Specific safety tips in Arabic (safetyTipsAr).
      4. Long-term mitigation strategies (longTermMitigation).
      
      Respond completely in Arabic for all text fields.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rootCause: { type: Type.STRING },
            suggestedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
            safetyTipsAr: { type: Type.STRING },
            longTermMitigation: { type: Type.STRING }
          },
          required: ["rootCause", "suggestedActions", "safetyTipsAr", "longTermMitigation"]
        }
      }
    });

    const text = (response.data as any).text;
    if (!text) return null;
    return JSON.parse(text.trim()) as IncidentAnalysis;
  } catch (error: any) {
    if ((error?.status === 'RESOURCE_EXHAUSTED' || error?.code === 429) && retries > 0) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return analyzeIncident(incident, retries - 1, delay * 1.5);
    }
    logger.error("Error analyzing incident:", error);
    return null;
  }
}

export async function chatWithLabAssistant(messages: { role: 'user' | 'model', parts: string }[]) {
  try {
    const hasKey = await ensureApiKey();
    if (!hasKey) return "لم يتم تمكين مفتاح API. يرجى مراجعة الإعدادات.";

    const callGemini = httpsCallable(functions, 'generateContent');
    
    // System instruction for the chat
    const systemPrompt = `You are "Mekhbari AI" (مخبري الذكي), an expert laboratory assistant specialized in the Algerian education system (Middle and High School). 
    Your expertise includes:
    1. Chemical safety and compatibility (MSDS knowledge).
    2. Physics and Chemistry experiment procedures according to the Algerian curriculum.
    3. Lab management best practices (inventory, storage, waste disposal).
    4. Laboratory calculations (normality, molarity, dilutions).
    
    Guidelines:
    - Respond strictly in Arabic (Algerian professional terminology).
    - Be precise and safety-oriented. If a request is dangerous, warn clearly.
    - Reference Algerian school legislation when relevant.
    - Keep responses concise but helpful.
    `;

    const contents = messages.slice(-10).map(m => `${m.role === 'user' ? 'User' : 'Model'}: ${sanitizeInput(m.parts, 2000)}`).join('\n');
    const fullPrompt = `${systemPrompt}\n\nConversation history:\n${contents}\n\nModel response:`;

    const result = await callGemini({
      model: GEMINI_MODEL_VISION,
      contents: fullPrompt
    });

    const text = (result.data as any).text;
    return text || "عذراً، لم أتمكن من توليد إجابة.";
  } catch (error) {
    logger.error("Lab Assistant Chat Error:", error);
    return "عذراً، حدث خطأ أثناء الاتصال بالمساعد الذكي. يرجى المحاولة لاحقاً.";
  }
}

export async function analyzeLabImage(base64Image: string) {
  try {
    const hasKey = await ensureApiKey();
    if (!hasKey) return null;

    const callGemini = httpsCallable(functions, 'generateContent');
    
    const result = await callGemini({
      model: GEMINI_MODEL_VISION,
      contents: [
        {
          role: "user",
          parts: [
            { text: "Identify the laboratory equipment or chemical in this image. Provide its name in Arabic, its primary use in school labs, and common safety warnings. Respond in JSON format with fields: nameAr, primaryUse, safetyWarnings." },
            { 
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = (result.data as any).text;
    return JSON.parse(text || '{}');
  } catch (error) {
    logger.error("AI Image Analysis Error:", error);
    return null;
  }
}

export interface ExperimentAnalysis {
  smartTitle: string;
  smartOutcome: string;
  suggestedSafetyNotes: string;
  materialsNeeded: { name: string; estimatedQty: string }[];
}

export async function analyzeExperiment(expData: any, retries = 3, delay = 5000): Promise<ExperimentAnalysis | null> {
  try {
    const hasKey = await ensureApiKey();
    if (!hasKey) return null;

    const callGemini = httpsCallable(functions, 'generateContent');
    
    const response = await callGemini({
      model: GEMINI_MODEL,
      contents: `You are an expert laboratory technician in Algeria. 
      Review this laboratory experiment and provide a professional summary and safety guidance.
      
      Experiment Data: ${JSON.stringify(expData)}
      
      Provide:
      1. A professional Arabic title (smartTitle).
      2. A concise pedagogical outcome in Arabic (smartOutcome).
      3. Critical safety notes in Arabic (suggestedSafetyNotes).
      4. List of materials likely needed based on the title if they are missing (materialsNeeded).
      
      Respond completely in Arabic.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            smartTitle: { type: Type.STRING },
            smartOutcome: { type: Type.STRING },
            suggestedSafetyNotes: { type: Type.STRING },
            materialsNeeded: { 
              type: Type.ARRAY, 
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  estimatedQty: { type: Type.STRING }
                },
                required: ["name", "estimatedQty"]
              }
            }
          },
          required: ["smartTitle", "smartOutcome", "suggestedSafetyNotes", "materialsNeeded"]
        }
      }
    });

    const text = (response.data as any).text;
    if (!text) return null;
    return JSON.parse(text.trim()) as ExperimentAnalysis;
  } catch (error: any) {
    if ((error?.status === 'RESOURCE_EXHAUSTED' || error?.code === 429) && retries > 0) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return analyzeExperiment(expData, retries - 1, delay * 1.5);
    }
    logger.error("Error analyzing experiment:", error);
    return null;
  }
}

export interface GlasswareCatalogSummaryHint {
  id: string;
  nameAr: string;
  designationFr: string;
  type: string;
  imageKey: string;
}

function buildGlasswareIdentificationCallablePayload(params: {
  query: string;
  imageBase64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  catalogSummary: GlasswareCatalogSummaryHint[];
}) {
  const compactCatalogHint = params.catalogSummary
    .slice(0, 80)
    .map(c => `${String(c.id || '')}: ${String(c.nameAr || '')} (${String(c.designationFr || '')}) [img:${String(c.imageKey || '')}]`)
    .join('\n');

  const promptText = `You are an expert Algerian Ministry of National Education physics, chemistry, and biology laboratory curator & equipment specialist.
Identify the laboratory glassware or porcelain item described by the user or shown in the uploaded image.

${params.query ? `User query / name hint: "${params.query}"` : 'User uploaded an image without text; identify the glassware precisely from visual shape, necks, graduations, spouts, stoppers, or side-arms.'}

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
  if (params.imageBase64) {
    parts.push({
      inlineData: {
        mimeType: params.mimeType,
        data: params.imageBase64,
      },
    });
  }

  return {
    model: GEMINI_MODEL_VISION,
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
          imageKey: { type: Type.STRING, enum: GLASSWARE_IMAGE_KEYS_FOR_AI },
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
  };
}

export async function identifyGlasswareWithAI(params: {
  query?: string;
  imageBase64?: string;
  mimeType?: 'image/jpeg' | 'image/png' | 'image/webp';
  catalogSummary?: GlasswareCatalogSummaryHint[];
}): Promise<any> {
  const hostname = getRuntimeHostname();
  const isStaticHost = isStaticHostingHostname(hostname);
  const tryExpress = shouldAttemptConfiguredExpressApi(hostname);
  const apiUrl = resolveExpressApiUrl('/api/gemini/glassware-identify');

  const sanitizedQuery = params.query ? sanitizeInput(params.query, 900) : '';
  const safeImageBase64 = params.imageBase64 || '';
  const safeMimeType = params.mimeType || 'image/jpeg';
  const safeCatalogSummary = (params.catalogSummary || []).slice(0, 80);

  let token = '';
  try {
    if (auth?.currentUser) {
      token = await auth.currentUser.getIdToken();
    }
  } catch (tErr) {
    console.warn('Could not retrieve Firebase token for glassware AI:', tErr);
  }

  const tryFirebaseFallback = async (): Promise<{ result: any | null; error: unknown | null }> => {
    try {
      const callablePayload = buildGlasswareIdentificationCallablePayload({
        query: sanitizedQuery,
        imageBase64: safeImageBase64,
        mimeType: safeMimeType,
        catalogSummary: safeCatalogSummary,
      });
      const fbRes = await callFirebaseGenerateContentFallback(callablePayload);
      if (fbRes.text) {
        return { result: parseGeminiJsonPayload(fbRes.text), error: null };
      }
      return { result: null, error: null };
    } catch (fbErr) {
      return { result: null, error: fbErr };
    }
  };

  if (tryExpress) {
    const preferPersonalKey = getCachedUserHasPersonalKey();
    const encryptedEnvelope = token ? await getUserAiKeyEnvelopeForRequest().catch((): null => null) : null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(apiUrl, {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({
        query: sanitizedQuery,
        imageBase64: safeImageBase64,
        mimeType: safeMimeType,
        catalogSummary: safeCatalogSummary,
        ...(preferPersonalKey ? { preferPersonalKey: true } : {}),
        ...(encryptedEnvelope ? { encryptedEnvelope } : {}),
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    const isJsonResponse = contentType.includes('application/json');
    const payload = isJsonResponse ? await res.json().catch(() => ({})) : {};

    if (res.ok && isJsonResponse) {
      return payload;
    }

    if (shouldDelegateExpressToCloudFunctions(res.status, payload?.code, isJsonResponse)) {
      const fallback = await tryFirebaseFallback();
      if (fallback.result && fallback.result.nameAr) {
        return fallback.result;
      }
      if (fallback.error) {
        throw mapFirebaseFallbackError(fallback.error, isStaticHost);
      }
      throw new AiServiceError(
        formatGeminiHttpError(res.status, payload?.error, isStaticHost, payload?.code),
        { code: payload?.code, keySource: payload?.keySource, statusCode: res.status }
      );
    }

    throw new AiServiceError(
      formatGeminiHttpError(res.status, payload?.error, isStaticHost, payload?.code),
      { code: payload?.code, keySource: payload?.keySource, statusCode: res.status }
    );
  }

  // Static host (e.g. github.io): try Firebase Cloud Functions first
  const fallback = await tryFirebaseFallback();
  if (fallback.result && fallback.result.nameAr) {
    return fallback.result;
  }
  if (fallback.error) {
    throw mapFirebaseFallbackError(fallback.error, true);
  }

  throw new AiServiceError(formatGeminiHttpError(405, '', true), {
    code: 'FUNCTIONS_UNAVAILABLE',
    statusCode: 405,
  });
}

export interface GlasswareBatchIntelligenceItem {
  id: string;
  nameAr: string;
  designationFr: string;
  type: string;
  unit: string;
  location: string;
  notes: string;
  imageKey?: (typeof GLASSWARE_IMAGE_KEYS_FOR_AI)[number] | string;
}

export async function getGlasswareBatchIntelligence(
  items: {
    id: string;
    nameAr?: string;
    designationFr?: string;
    type?: string;
    notes?: string;
    imageKey?: string;
  }[],
  retries = 2,
  delay = 2000
): Promise<GlasswareBatchIntelligenceItem[] | null> {
  if (!items || items.length === 0) return [];

  try {
    const sanitizedItems = items.slice(0, 15).map((item) => ({
      id: item.id,
      nameAr: sanitizeInput(item.nameAr || '', 160),
      designationFr: sanitizeInput(item.designationFr || '', 160),
      type: sanitizeInput(item.type || '', 80),
      notes: sanitizeInput(item.notes || '', 200),
      currentImageKey: item.imageKey || '',
    }));

    const response = await callGeminiAPI({
      model: GEMINI_MODEL,
      contents: `You are an expert Algerian Ministry of National Education school laboratory curator & glassware specialist.
Review and standardize metadata and visual imageKey for each laboratory glassware or porcelain item in the input array, keeping the exact same "id" for every item and preserving any existing volume/capacity (e.g. "250 ml", "50 ml") mentioned in its name.

Input items: ${JSON.stringify(sanitizedItems)}

Allowed imageKey visual keys: ${GLASSWARE_IMAGE_KEYS_FOR_AI.join(', ')}

For each item return a JSON object with:
- id: exact matching id from input
- nameAr: clean standardized Algerian Arabic glassware name preserving capacity if present (e.g. "بيشر مدرج 250 ml")
- designationFr: accurate French laboratory designation preserving capacity if present (e.g. "Bécher gradué en verre borosilicaté 250 ml")
- type: short Arabic glassware category label (e.g. "بيشر", "حوجلة عيارية", "سحاحة", "مخبار مدرج", "ماصة", "أنبوب اختبار", "قمع", "مكثف", "مجفف")
- unit: standard inventory unit in Arabic ("قطعة" or "علبة" or "طقم")
- location: recommended Arabic cabinet & shelf placement (e.g. "خزانة الزجاجيات — الرف A1")
- notes: concise Arabic scientific note covering material (e.g. زجاج البوروسيليكات 3.3), thermal resistance, and care/safety tips (1-2 sentences).
- imageKey: exact matching visual imageKey from the allowed enum matching the true physical glassware shape (fix any mismatch!).`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              nameAr: { type: Type.STRING },
              designationFr: { type: Type.STRING },
              type: { type: Type.STRING },
              unit: { type: Type.STRING },
              location: { type: Type.STRING },
              notes: { type: Type.STRING },
              imageKey: { type: Type.STRING, enum: GLASSWARE_IMAGE_KEYS_FOR_AI },
            },
            required: ['id', 'nameAr', 'designationFr', 'type', 'unit', 'location', 'notes', 'imageKey'],
          },
        },
      },
    });

    const text = (response.data as any)?.text;
    if (!text) return null;
    const parsed = parseGeminiJsonPayload(text);
    return Array.isArray(parsed) ? (parsed as GlasswareBatchIntelligenceItem[]) : null;
  } catch (error: any) {
    if (error instanceof AiServiceError) {
      const isTransientQuota =
        (error.statusCode === 429 || error.code === 'AI_SERVICE_BUSY') && retries > 0;
      if (isTransientQuota) {
        await new Promise((resolve) => setTimeout(resolve, delay));
        return getGlasswareBatchIntelligence(items, retries - 1, Math.round(delay * 1.6));
      }
      throw error;
    }

    const msg = error?.message || String(error);
    if ((msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) && retries > 0) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      return getGlasswareBatchIntelligence(items, retries - 1, Math.round(delay * 1.6));
    }
    logger.error('Error fetching batch glassware intelligence:', error);
    return null;
  }
}

export interface GlasswareImageIntelligenceResult {
  imageKey: string;
  reasonAr: string;
  mismatchDetected: boolean;
  recommendedNameAr?: string;
  recommendedDesignationFr?: string;
  recommendedType?: string;
  recommendedLocation?: string;
}

export async function getGlasswareImageIntelligence(params: {
  nameAr?: string;
  designationFr?: string;
  type?: string;
  notes?: string;
  currentImageKey?: string;
  imageBase64?: string;
  mimeType?: 'image/jpeg' | 'image/png' | 'image/webp';
}): Promise<GlasswareImageIntelligenceResult | null> {
  const cleanName = sanitizeInput(params.nameAr || '', 200);
  const cleanFr = sanitizeInput(params.designationFr || '', 200);
  const cleanType = sanitizeInput(params.type || '', 100);
  const cleanNotes = sanitizeInput(params.notes || '', 300);

  const promptText = `You are an expert Algerian Ministry of National Education school chemistry & physics laboratory curator.
Select the most accurate visual studio imageKey for this glassware/porcelain item based on its scientific description${params.imageBase64 ? ' and the attached photograph' : ''}.

Item information:
- Arabic name: "${cleanName || 'غير محدد'}"
- French designation: "${cleanFr || 'غير محدد'}"
- Type label: "${cleanType || 'غير محدد'}"
- Notes: "${cleanNotes || ''}"
- Current assigned imageKey: "${params.currentImageKey || 'none'}"

Carefully distinguish similar glassware:
- volumetric_flask (حوجلة عيارية / Fiole jaugée) vs round_flask (حوجلة كروية / Ballon) vs erlenmeyer (حوجلة مخروطية / Erlenmeyer)
- separatory_funnel (قمع فصل / Ampoule à décanter) vs dropping_funnel (قمع تنقيط متوازن الضغط) vs filter_funnel (قمع ترشيح زجاجي) vs buchner_funnel (قمع بوخنر الخزفي) vs buchner_vacuum_flask (حوجلة الترشيح بالشفط)
- volumetric_pipette (ماصة عيارية) vs graduated_pipette (ماصة مدرجة) vs mohr_burette (سحاحة مدرجة)
- side_arm_test_tube (أنبوب اختبار بذراع جانبي) vs test_tube (أنبوب اختبار عادي) vs u_tube_electrolysis (أنبوب حرف U)
- allihn_condenser (مكثف كروي أليهن) vs liebig_condenser (مكثف ليبيق)
- reagent_bottle (قارورة كواشف عسلية معتمة) vs reagent_bottle_clear (قارورة كواشف شفافة) vs dropper_bottle (قارورة قطارة) vs wash_bottle (قارورة غسيل بيسيت)

Allowed imageKey values: ${GLASSWARE_IMAGE_KEYS_FOR_AI.join(', ')}

Return strictly JSON:
- imageKey: best matching visual key from the enum
- reasonAr: 1 concise Arabic sentence explaining why this image matches the item (or why the previous image was inaccurate)
- mismatchDetected: boolean (true if current assigned imageKey was wrong or blank/mismatched)
- recommendedNameAr: cleaned Arabic name if current name looks incomplete/inaccurate, else keep current nameAr
- recommendedDesignationFr: accurate French scientific designation (preserve capacity)
- recommendedType: short Arabic category label
- recommendedLocation: recommended Arabic shelf/cabinet placement`;

  const parts: any[] = [{ text: promptText }];
  if (params.imageBase64) {
    parts.push({
      inlineData: {
        mimeType: params.mimeType || 'image/jpeg',
        data: params.imageBase64,
      },
    });
  }

  const response = await callGeminiAPI({
    model: GEMINI_MODEL_VISION,
    contents: [{ role: 'user', parts }],
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          imageKey: { type: Type.STRING, enum: GLASSWARE_IMAGE_KEYS_FOR_AI },
          reasonAr: { type: Type.STRING },
          mismatchDetected: { type: Type.BOOLEAN },
          recommendedNameAr: { type: Type.STRING },
          recommendedDesignationFr: { type: Type.STRING },
          recommendedType: { type: Type.STRING },
          recommendedLocation: { type: Type.STRING },
        },
        required: ['imageKey', 'reasonAr', 'mismatchDetected'],
      },
    },
  });

  const text = (response.data as any)?.text;
  if (!text) return null;
  return parseGeminiJsonPayload(text) as GlasswareImageIntelligenceResult;
}

export interface AiProposalField {
  key: string;
  label: string;
  proposedValue: string;
  currentValue?: string;
}

export interface AiProposalPayload {
  title: string;
  summary: string;
  targetType?: string;
  fields: AiProposalField[];
  draftText?: string;
}

export interface PageCopilotTurnResult {
  replyAr: string;
  spokenSummaryAr?: string;
  followUpPrompts?: string[];
  proposal?: AiProposalPayload | null;
  keySource?: 'personal' | 'shared';
}

export interface InventoryImageInspectionResult {
  detectedNameAr: string;
  detectedNameFr: string;
  conditionStatus: string;
  suggestedQuantity: string;
  suggestedLocation: string;
  hazardNotes: string;
  confidenceNote: string;
  fields?: AiProposalField[];
  keySource?: 'personal' | 'shared';
}

export interface StemTutorResponse {
  explanationAr: string;
  practicalTipAr: string;
  keyFormula?: string;
  stepByStep?: string[];
  quickCheckQuestion?: string;
  quickCheckAnswer?: string;
  keySource?: 'personal' | 'shared';
}

export async function runPageCopilotTurn(params: {
  pageTitle: string;
  pageDomain: string;
  routePath: string;
  userRole: string;
  userPrompt: string;
  snapshotSummary?: Record<string, unknown>;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  imageBase64?: string;
  imageMimeType?: string;
  editableFieldsHint?: Array<{ key: string; label: string; currentValue?: string }>;
}): Promise<PageCopilotTurnResult> {
  const safePrompt = sanitizeInput(params.userPrompt, 3000);
  const safeHistory = (params.history || [])
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${sanitizeInput(m.text, 800)}`)
    .join('\n');

  const compactSnapshot = params.snapshotSummary
    ? JSON.stringify(params.snapshotSummary).slice(0, 6000)
    : '{}';
  const compactFields =
    params.editableFieldsHint && params.editableFieldsHint.length > 0
      ? JSON.stringify(params.editableFieldsHint.slice(0, 20))
      : '[]';

  const systemContext = `You are "Mekhbari AI" (مساعد مخبري الذكي), an expert Algerian Ministry of National Education school laboratory management, physics/chemistry/biology pedagogy, and administrative copilot.
Current Page Context:
- Page Title: ${sanitizeInput(params.pageTitle, 180)}
- Domain: ${sanitizeInput(params.pageDomain, 80)}
- Route: ${sanitizeInput(params.routePath, 120)}
- Active User Role: ${sanitizeInput(params.userRole, 120)}
- Editable Fields Hint (if the user wants autofill/form drafting): ${compactFields}
- Live Page Data Snapshot: ${compactSnapshot}

Conversation History:
${safeHistory || '(new conversation)'}

User Request:
${safePrompt}

Instructions:
1. Respond in clear, accurate professional Arabic suited for Algerian high/middle school laboratories.
2. Base insights strictly on the provided snapshot and scientific/regulatory accuracy. Never fabricate stock numbers not present in the snapshot.
3. Provide:
   - replyAr: helpful, concise Markdown-free Arabic answer.
   - spokenSummaryAr: 1-2 short natural Arabic sentences suitable for voice playback.
   - followUpPrompts: 2-3 short relevant follow-up questions/prompts in Arabic.
   - proposal (OPTIONAL — include ONLY when the user asks to fill fields, draft a report/document, schedule an activity, or suggest structured edits): object with title, summary, targetType ("form_fill" | "draft" | "analysis"), fields (array of { key, label, proposedValue, currentValue }), and optional draftText.`;

  const contentsPayload = params.imageBase64
    ? [
        {
          role: 'user',
          parts: [
            { text: systemContext },
            {
              inlineData: {
                mimeType: params.imageMimeType || 'image/jpeg',
                data: params.imageBase64,
              },
            },
          ],
        },
      ]
    : systemContext;

  const response = await callGeminiAPI({
    model: params.imageBase64 ? GEMINI_MODEL_VISION : GEMINI_MODEL,
    contents: contentsPayload,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          replyAr: { type: Type.STRING },
          spokenSummaryAr: { type: Type.STRING },
          followUpPrompts: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          proposal: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              targetType: { type: Type.STRING },
              fields: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    key: { type: Type.STRING },
                    label: { type: Type.STRING },
                    proposedValue: { type: Type.STRING },
                    currentValue: { type: Type.STRING },
                  },
                  required: ['key', 'label', 'proposedValue'],
                },
              },
              draftText: { type: Type.STRING },
            },
            required: ['title', 'summary', 'fields'],
          },
        },
        required: ['replyAr', 'spokenSummaryAr', 'followUpPrompts'],
      },
    },
  });

  const rawText = (response.data as any)?.text;
  if (!rawText) {
    throw new AiServiceError('لم يتم استلام رد من خدمة الذكاء الاصطناعي.', {
      code: 'EMPTY_RESPONSE',
      statusCode: 502,
    });
  }

  const parsed = parseGeminiJsonPayload(rawText);
  const rawProposal = parsed?.proposal;
  const cleanFields: AiProposalField[] = Array.isArray(rawProposal?.fields)
    ? rawProposal.fields
        .filter((f: any) => f && f.key && f.label)
        .map((f: any) => ({
          key: String(f.key),
          label: String(f.label),
          proposedValue: String(f.proposedValue ?? ''),
          currentValue: f.currentValue ? String(f.currentValue) : undefined,
        }))
    : [];

  const normalizedProposal: AiProposalPayload | null =
    rawProposal && (cleanFields.length > 0 || rawProposal.draftText)
      ? {
          title: String(rawProposal.title || 'مقترح ذكي للمراجعة'),
          summary: String(rawProposal.summary || ''),
          targetType: rawProposal.targetType ? String(rawProposal.targetType) : undefined,
          fields: cleanFields,
          draftText: rawProposal.draftText ? String(rawProposal.draftText) : undefined,
        }
      : null;

  return {
    replyAr: String(parsed?.replyAr || ''),
    spokenSummaryAr: parsed?.spokenSummaryAr ? String(parsed.spokenSummaryAr) : undefined,
    followUpPrompts: Array.isArray(parsed?.followUpPrompts)
      ? parsed.followUpPrompts.map((p: any) => String(p)).filter(Boolean).slice(0, 4)
      : [],
    proposal: normalizedProposal,
    keySource: (response.data as any)?.keySource,
  };
}

export async function inspectInventoryImageWithAI(params: {
  imageBase64: string;
  mimeType: string;
  pageTitle: string;
  contextHint?: string;
}): Promise<InventoryImageInspectionResult> {
  const safePageTitle = sanitizeInput(params.pageTitle, 160);
  const safeHint = sanitizeInput(params.contextHint || '', 400);

  const promptText = `You are a school science laboratory curator and chemical/equipment safety inspector in Algeria.
Inspect the uploaded photograph from the "${safePageTitle}" page.
${safeHint ? `User context hint: "${safeHint}"` : ''}

Identify the laboratory item, reagent label, instrument, or condition shown in the image and return structured JSON in Algerian scientific Arabic (and accurate French/IUPAC designation):
- detectedNameAr: clear Arabic name of the reagent/instrument/equipment
- detectedNameFr: accurate French or international scientific designation
- conditionStatus: observed physical status in Arabic (e.g. "سليم وجاهز للاستعمال", "يحتاج صيانة / معايرة", "قارورة منتهية الصلاحية أو تالفة")
- suggestedQuantity: estimated visible quantity as string (e.g. "1" or "250 ml")
- suggestedLocation: recommended laboratory cabinet/shelf in Arabic
- hazardNotes: concise safety, expiry, GHS, or maintenance notes in Arabic
- confidenceNote: short Arabic sentence summarizing what is visible and confidence level`;

  const response = await callGeminiAPI({
    model: GEMINI_MODEL_VISION,
    contents: [
      {
        role: 'user',
        parts: [
          { text: promptText },
          {
            inlineData: {
              mimeType: params.mimeType || 'image/jpeg',
              data: params.imageBase64,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          detectedNameAr: { type: Type.STRING },
          detectedNameFr: { type: Type.STRING },
          conditionStatus: { type: Type.STRING },
          suggestedQuantity: { type: Type.STRING },
          suggestedLocation: { type: Type.STRING },
          hazardNotes: { type: Type.STRING },
          confidenceNote: { type: Type.STRING },
          fields: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                key: { type: Type.STRING },
                label: { type: Type.STRING },
                proposedValue: { type: Type.STRING },
              },
              required: ['key', 'label', 'proposedValue'],
            },
          },
        },
        required: [
          'detectedNameAr',
          'detectedNameFr',
          'conditionStatus',
          'suggestedQuantity',
          'suggestedLocation',
          'hazardNotes',
          'confidenceNote',
        ],
      },
    },
  });

  const rawText = (response.data as any)?.text;
  if (!rawText) {
    throw new AiServiceError('تعذر استخراج بيانات الصورة من خدمة الذكاء الاصطناعي.', {
      code: 'EMPTY_RESPONSE',
      statusCode: 502,
    });
  }

  const parsed = parseGeminiJsonPayload(rawText);
  return {
    detectedNameAr: String(parsed?.detectedNameAr || 'عنصر مخبري غير محدد'),
    detectedNameFr: String(parsed?.detectedNameFr || ''),
    conditionStatus: String(parsed?.conditionStatus || 'يحتاج معاينة'),
    suggestedQuantity: String(parsed?.suggestedQuantity || '1'),
    suggestedLocation: String(parsed?.suggestedLocation || ''),
    hazardNotes: String(parsed?.hazardNotes || ''),
    confidenceNote: String(parsed?.confidenceNote || ''),
    fields: Array.isArray(parsed?.fields)
      ? parsed.fields.map((f: any) => ({
          key: String(f.key),
          label: String(f.label),
          proposedValue: String(f.proposedValue ?? ''),
        }))
      : undefined,
    keySource: (response.data as any)?.keySource,
  };
}

export async function askStemTutorWithAI(params: {
  moduleTitle: string;
  question: string;
  simulationState?: Record<string, unknown>;
}): Promise<StemTutorResponse> {
  const safeModule = sanitizeInput(params.moduleTitle, 200);
  const safeQuestion = sanitizeInput(params.question, 1500);
  const compactState = params.simulationState
    ? JSON.stringify(params.simulationState).slice(0, 4000)
    : '{}';

  const promptText = `You are an interactive Algerian high/middle school STEM Laboratory & Simulation Tutor (Physics, Chemistry, Biology, Earth Sciences, Astronomy).
Active Module: ${safeModule}
Current Simulation / Lab Tool State: ${compactState}
Question: ${safeQuestion}

Respond strictly in clear pedagogical Arabic JSON:
- explanationAr: clear, intuitive scientific explanation connected to the current simulation/tool state.
- practicalTipAr: hands-on laboratory measurement or safety observation tip for students/teachers.
- keyFormula: main mathematical/chemical equation or formula in clean ASCII/Unicode notation (empty string if purely descriptive).
- stepByStep: 3-5 concise logical steps to understand or perform the experiment/calculation.
- quickCheckQuestion: a short conceptual self-check question for the learner in Arabic.
- quickCheckAnswer: concise model answer to quickCheckQuestion in Arabic.`;

  const response = await callGeminiAPI({
    model: GEMINI_MODEL,
    contents: promptText,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          explanationAr: { type: Type.STRING },
          practicalTipAr: { type: Type.STRING },
          keyFormula: { type: Type.STRING },
          stepByStep: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          quickCheckQuestion: { type: Type.STRING },
          quickCheckAnswer: { type: Type.STRING },
        },
        required: [
          'explanationAr',
          'practicalTipAr',
          'stepByStep',
          'quickCheckQuestion',
          'quickCheckAnswer',
        ],
      },
    },
  });

  const rawText = (response.data as any)?.text;
  if (!rawText) {
    throw new AiServiceError('لم يتم استلام شرح من المعلم العلمي الذكي.', {
      code: 'EMPTY_RESPONSE',
      statusCode: 502,
    });
  }

  const parsed = parseGeminiJsonPayload(rawText);
  return {
    explanationAr: String(parsed?.explanationAr || ''),
    practicalTipAr: String(parsed?.practicalTipAr || ''),
    keyFormula: parsed?.keyFormula ? String(parsed.keyFormula) : undefined,
    stepByStep: Array.isArray(parsed?.stepByStep)
      ? parsed.stepByStep.map((s: any) => String(s)).filter(Boolean)
      : [],
    quickCheckQuestion: parsed?.quickCheckQuestion ? String(parsed.quickCheckQuestion) : undefined,
    quickCheckAnswer: parsed?.quickCheckAnswer ? String(parsed.quickCheckAnswer) : undefined,
    keySource: (response.data as any)?.keySource,
  };
}

export async function transcribeAudioWithAI(params: {
  audioBase64: string;
  mimeType: string;
  languageHint?: string;
}): Promise<{ text: string; keySource?: 'personal' | 'shared' }> {
  const hostname = getRuntimeHostname();
  const isStaticHost = isStaticHostingHostname(hostname);
  const tryExpress = shouldAttemptConfiguredExpressApi(hostname);

  const invokeCloudFallback = async (): Promise<{ text: string; keySource?: 'personal' | 'shared' }> => {
    if (!auth?.currentUser) {
      throw new AiServiceError(formatGeminiHttpError(401, '', isStaticHost), {
        code: 'UNAUTHENTICATED',
        statusCode: 401,
      });
    }
    const callable = firebaseHttpsCallable<any, { text?: string; keySource?: 'personal' | 'shared' }>(
      firebaseFunctions,
      'transcribeAudio'
    );
    const result = await callable({
      audioBase64: params.audioBase64,
      mimeType: params.mimeType,
      languageHint: params.languageHint || 'Arabic or French',
    });
    return {
      text: String(result?.data?.text || '').trim(),
      keySource: result?.data?.keySource,
    };
  };

  if (tryExpress) {
    let token = '';
    try {
      if (auth?.currentUser) {
        token = await auth.currentUser.getIdToken();
      }
    } catch { /* ignore token retrieval failure */ }

    const preferPersonalKey = getCachedUserHasPersonalKey();
    const encryptedEnvelope = token ? await getUserAiKeyEnvelopeForRequest().catch((): null => null) : null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(resolveExpressApiUrl('/api/gemini/transcribe'), {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({
        audioBase64: params.audioBase64,
        mimeType: params.mimeType,
        languageHint: params.languageHint || 'Arabic or French',
        ...(preferPersonalKey ? { preferPersonalKey: true } : {}),
        ...(encryptedEnvelope ? { encryptedEnvelope } : {}),
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const payload = isJson ? await res.json().catch(() => ({})) : {};

    if (res.ok && isJson) {
      return {
        text: String(payload?.text || '').trim(),
        keySource: payload?.keySource,
      };
    }

    if (shouldDelegateExpressToCloudFunctions(res.status, payload?.code, isJson)) {
      try {
        return await invokeCloudFallback();
      } catch (fbErr) {
        throw mapFirebaseFallbackError(fbErr, isStaticHost);
      }
    }

    throw new AiServiceError(
      formatGeminiHttpError(res.status, payload?.error, isStaticHost, payload?.code),
      { code: payload?.code, keySource: payload?.keySource, statusCode: res.status }
    );
  }

  try {
    return await invokeCloudFallback();
  } catch (fbErr) {
    throw mapFirebaseFallbackError(fbErr, isStaticHost);
  }
}

export async function generateSpeechWithAI(params: {
  text: string;
  voiceName?: string;
  style?: string;
}): Promise<{ audioBase64: string; mimeType: string; keySource?: 'personal' | 'shared' }> {
  const hostname = getRuntimeHostname();
  const isStaticHost = isStaticHostingHostname(hostname);
  const tryExpress = shouldAttemptConfiguredExpressApi(hostname);

  const invokeCloudFallback = async (): Promise<{
    audioBase64: string;
    mimeType: string;
    keySource?: 'personal' | 'shared';
  }> => {
    if (!auth?.currentUser) {
      throw new AiServiceError(formatGeminiHttpError(401, '', isStaticHost), {
        code: 'UNAUTHENTICATED',
        statusCode: 401,
      });
    }
    const callable = firebaseHttpsCallable<
      any,
      { audioBase64?: string; mimeType?: string; keySource?: 'personal' | 'shared' }
    >(firebaseFunctions, 'generateSpeech');
    const result = await callable({
      text: params.text,
      voiceName: params.voiceName,
      style: params.style,
    });
    const audioBase64 = String(result?.data?.audioBase64 || '');
    if (!audioBase64) {
      throw new AiServiceError('تعذر توليد الصوت من الخدمة السحابية.', {
        code: 'EMPTY_TTS_AUDIO',
        statusCode: 502,
      });
    }
    return {
      audioBase64,
      mimeType: String(result?.data?.mimeType || 'audio/wav'),
      keySource: result?.data?.keySource,
    };
  };

  if (tryExpress) {
    let token = '';
    try {
      if (auth?.currentUser) {
        token = await auth.currentUser.getIdToken();
      }
    } catch { /* ignore token retrieval failure */ }

    const preferPersonalKey = getCachedUserHasPersonalKey();
    const encryptedEnvelope = token ? await getUserAiKeyEnvelopeForRequest().catch((): null => null) : null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(resolveExpressApiUrl('/api/gemini/tts'), {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({
        text: params.text,
        voiceName: params.voiceName,
        style: params.style,
        ...(preferPersonalKey ? { preferPersonalKey: true } : {}),
        ...(encryptedEnvelope ? { encryptedEnvelope } : {}),
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const payload = isJson ? await res.json().catch(() => ({})) : {};

    if (res.ok && isJson && payload?.audioBase64) {
      return {
        audioBase64: String(payload.audioBase64),
        mimeType: String(payload.mimeType || 'audio/wav'),
        keySource: payload.keySource,
      };
    }

    if (shouldDelegateExpressToCloudFunctions(res.status, payload?.code, isJson)) {
      try {
        return await invokeCloudFallback();
      } catch (fbErr) {
        throw mapFirebaseFallbackError(fbErr, isStaticHost);
      }
    }

    throw new AiServiceError(
      formatGeminiHttpError(res.status, payload?.error, isStaticHost, payload?.code),
      { code: payload?.code, keySource: payload?.keySource, statusCode: res.status }
    );
  }

  try {
    return await invokeCloudFallback();
  } catch (fbErr) {
    throw mapFirebaseFallbackError(fbErr, isStaticHost);
  }
}

export interface WebGlasswareImageCandidate {
  id: string;
  title: string;
  thumbUrl: string;
  fullUrl: string;
  sourceName: 'Wikimedia Commons' | 'Wikipedia' | 'Openverse' | 'Web';
  sourcePageUrl?: string;
  license?: string;
  width?: number;
  height?: number;
  mimeType?: string;
}

export interface WebGlasswareImageSearchResponse {
  results: WebGlasswareImageCandidate[];
  searchedQueries: string[];
  aiSuggestedLabelAr?: string;
  aiSuggestedLabelFr?: string;
  sourcesUsed: string[];
}

export async function searchWebGlasswareImages(params: {
  query: string;
  designationFr?: string;
  useAiExpansion?: boolean;
  domain?: 'glassware' | 'equipment';
  equipmentType?: string;
}): Promise<WebGlasswareImageSearchResponse> {
  const hostname = getRuntimeHostname();
  if (!shouldAttemptConfiguredExpressApi(hostname)) {
    throw new Error('البحث المباشر عن الصور على الويب يتطلب تشغيل المنصة عبر خادم التطبيق الكامل (API Backend).');
  }

  let token = '';
  try {
    if (auth?.currentUser) {
      token = await auth.currentUser.getIdToken();
    }
  } catch { /* ignore token retrieval failure */ }

  const preferPersonalKey = getCachedUserHasPersonalKey();
  const encryptedEnvelope = token ? await getUserAiKeyEnvelopeForRequest().catch((): null => null) : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(resolveExpressApiUrl('/api/glassware/web-image-search'), {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify({
      query: sanitizeInput(params.query || '', 240),
      designationFr: sanitizeInput(params.designationFr || '', 240),
      domain: params.domain || 'glassware',
      equipmentType: sanitizeInput(params.equipmentType || '', 60),
      useAiExpansion: params.useAiExpansion !== false,
      ...(preferPersonalKey ? { preferPersonalKey: true } : {}),
      ...(encryptedEnvelope ? { encryptedEnvelope } : {}),
    }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      throw new AiServiceError(formatGeminiHttpError(401, payload?.error, isStaticHostingHostname(hostname), payload?.code), {
        code: 'UNAUTHENTICATED',
        statusCode: 401,
      });
    }
    throw new Error(payload?.error || `تعذر إتمام البحث عن الصور على الويب (HTTP ${res.status}).`);
  }

  return {
    results: Array.isArray(payload?.results) ? payload.results : [],
    searchedQueries: Array.isArray(payload?.searchedQueries) ? payload.searchedQueries : [],
    aiSuggestedLabelAr: payload?.aiSuggestedLabelAr,
    aiSuggestedLabelFr: payload?.aiSuggestedLabelFr,
    sourcesUsed: Array.isArray(payload?.sourcesUsed) ? payload.sourcesUsed : [],
  };
}

async function searchClientWikipediaFallback(query: string): Promise<WebImageSearchResult[]> {
  try {
    const apiUrl = new URL('https://en.wikipedia.org/w/api.php');
    apiUrl.searchParams.set('origin', '*');
    apiUrl.searchParams.set('action', 'query');
    apiUrl.searchParams.set('generator', 'search');
    apiUrl.searchParams.set('gsrsearch', query);
    apiUrl.searchParams.set('gsrlimit', '6');
    apiUrl.searchParams.set('prop', 'pageimages|info');
    apiUrl.searchParams.set('inprop', 'url');
    apiUrl.searchParams.set('piprop', 'thumbnail|original');
    apiUrl.searchParams.set('pithumbsize', '640');
    apiUrl.searchParams.set('format', 'json');

    const resp = await fetch(apiUrl.toString(), { signal: AbortSignal.timeout(6500) });
    if (!resp.ok) return [];
    const data = await resp.json().catch(() => null);
    const pages = data?.query?.pages ? Object.values(data.query.pages as Record<string, any>) : [];
    const out: WebImageSearchResult[] = [];
    for (const page of pages) {
      const thumbSrc = page?.thumbnail?.source || page?.original?.source;
      if (!thumbSrc || /\.svg(\?|$)/i.test(String(thumbSrc))) continue;
      out.push({
        id: `wp_en_${page.pageid || out.length}`,
        title: String(page.title || query),
        thumbUrl: String(thumbSrc),
        fullUrl: String(thumbSrc),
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

async function searchClientWikimediaCommonsFallback(query: string): Promise<WebImageSearchResult[]> {
  try {
    const apiUrl = new URL('https://commons.wikimedia.org/w/api.php');
    apiUrl.searchParams.set('origin', '*');
    apiUrl.searchParams.set('action', 'query');
    apiUrl.searchParams.set('generator', 'search');
    apiUrl.searchParams.set('gsrnamespace', '6');
    apiUrl.searchParams.set('gsrsearch', query);
    apiUrl.searchParams.set('gsrlimit', '8');
    apiUrl.searchParams.set('prop', 'imageinfo');
    apiUrl.searchParams.set('iiprop', 'url|mime|size|extmetadata');
    apiUrl.searchParams.set('iiurlwidth', '640');
    apiUrl.searchParams.set('format', 'json');

    const resp = await fetch(apiUrl.toString(), { signal: AbortSignal.timeout(6500) });
    if (!resp.ok) return [];
    const data = await resp.json().catch(() => null);
    const pages = data?.query?.pages ? Object.values(data.query.pages as Record<string, any>) : [];
    const out: WebImageSearchResult[] = [];
    for (const page of pages) {
      const info = page?.imageinfo?.[0];
      const mime = String(info?.mime || '');
      const thumb = String(info?.thumburl || info?.url || '');
      if (!thumb || !/^image\/(jpeg|png|webp)$/i.test(mime)) continue;
      out.push({
        id: `commons_${page.pageid || out.length}`,
        title: String(page.title || query),
        thumbUrl: thumb,
        fullUrl: thumb,
        sourceName: 'Wikimedia Commons',
        sourcePageUrl: info?.descriptionurl ? String(info.descriptionurl) : undefined,
        license: 'Wikimedia Commons',
        width: Number(info?.thumbwidth || info?.width) || undefined,
        height: Number(info?.thumbheight || info?.height) || undefined,
        mimeType: mime,
      });
    }
    return out;
  } catch {
    return [];
  }
}

export async function getLocalStudioEquipmentImageCandidates(draft: {
  name?: string;
  smartNameAr?: string;
  imageKeyword?: string;
  smartDescriptionAr?: string;
}): Promise<EquipmentImageSuggestionCandidate[]> {
  const matches = findMatchedStudioCatalogEntries(draft, 3);
  if (matches.length === 0) return [];

  try {
    const { GLASSWARE_IMAGE_MAP } = await import('../data/glasswareCatalog');
    return matches
      .map((m): EquipmentImageSuggestionCandidate | null => {
        const assetUrl = GLASSWARE_IMAGE_MAP[m.imageKey];
        if (!assetUrl) return null;
        return {
          id: `studio_${m.imageKey}`,
          title: m.titleAr,
          thumbUrl: assetUrl,
          fullUrl: assetUrl,
          sourceName: 'الكتالوج المحلي',
          studioStyleLabel: STUDIO_ISOLATED_LABEL,
          isStudioIsolated: true,
          isBundledStudio: true,
          studioImageKey: m.imageKey,
        };
      })
      .filter((entry): entry is EquipmentImageSuggestionCandidate => entry !== null);
  } catch {
    return [];
  }
}

async function isolateSuggestedCandidateToStudio(
  candidate: EquipmentImageSuggestionCandidate
): Promise<EquipmentImageSuggestionCandidate | null> {
  if (candidate.isBundledStudio || candidate.isStudioIsolated) {
    return {
      ...candidate,
      isStudioIsolated: true,
      studioStyleLabel: STUDIO_ISOLATED_LABEL,
    };
  }

  if (typeof document === 'undefined') {
    return null;
  }

  const sourceUrl = (candidate.fullUrl || candidate.thumbUrl || '').trim();
  if (!sourceUrl) return null;

  try {
    const { normalizeImageToStudioStyle, prepareImageForAIUpload } = await import(
      '../utils/studioImageProcessor'
    );

    try {
      const preparedDirect = await prepareImageForAIUpload(sourceUrl, 768);
      const studioDataUrl = await normalizeImageToStudioStyle(preparedDirect.previewDataUrl, 640, 480);
      return markCandidateAsStudioIsolated(candidate, studioDataUrl);
    } catch {
      const fetched = await fetchWebGlasswareImageAsDataUrl(sourceUrl);
      const preparedProxy = await prepareImageForAIUpload(fetched.dataUrl, 768);
      const studioDataUrl = await normalizeImageToStudioStyle(preparedProxy.previewDataUrl, 640, 480);
      return markCandidateAsStudioIsolated(candidate, studioDataUrl);
    }
  } catch {
    return null;
  }
}

export async function suggestEquipmentImages(params: {
  name?: string;
  smartNameAr?: string;
  imageKeyword?: string;
  smartDescriptionAr?: string;
  type?: string;
  useAiExpansion?: boolean;
}): Promise<{
  candidates: EquipmentImageSuggestionCandidate[];
  searchedQueries: string[];
}> {
  const primaryQuery = (params.name || params.smartNameAr || params.imageKeyword || '').trim();
  const designationHint = (params.imageKeyword || params.smartNameAr || '').trim();

  if (!primaryQuery && !designationHint) {
    return { candidates: [], searchedQueries: [] };
  }

  const studioCandidates = await getLocalStudioEquipmentImageCandidates({
    name: params.name,
    smartNameAr: params.smartNameAr,
    imageKeyword: params.imageKeyword,
    smartDescriptionAr: params.smartDescriptionAr,
  });

  let webResults: WebImageSearchResult[] = [];
  let searchedQueries: string[] = [];

  try {
    if (shouldAttemptConfiguredExpressApi(getRuntimeHostname())) {
      const resp = await searchWebGlasswareImages({
        query: primaryQuery || designationHint,
        designationFr: designationHint !== primaryQuery ? designationHint : undefined,
        domain: 'equipment',
        equipmentType: params.type,
        useAiExpansion: params.useAiExpansion !== false,
      });
      webResults = resp.results;
      searchedQueries = resp.searchedQueries;
    }
  } catch {
    // Fall back to direct CORS Wikimedia/Wikipedia query below
  }

  if (webResults.length === 0) {
    const fallbackQueries = expandEquipmentWebSearchQueries(
      primaryQuery || designationHint,
      designationHint,
      params.type
    );
    searchedQueries = fallbackQueries;
    const primaryFallbackQuery = fallbackQueries[0] || designationHint || primaryQuery;
    if (primaryFallbackQuery) {
      const [wp, wc] = await Promise.all([
        searchClientWikipediaFallback(primaryFallbackQuery),
        searchClientWikimediaCommonsFallback(primaryFallbackQuery),
      ]);
      webResults = dedupeAndRankWebImages([...wp, ...wc], 12);
    }
  }

  const rawMerged = mergeEquipmentImageSuggestions(studioCandidates, webResults, 10);
  const isolatedList = (
    await Promise.all(rawMerged.map((cand) => isolateSuggestedCandidateToStudio(cand)))
  ).filter((item): item is EquipmentImageSuggestionCandidate => item !== null);

  return {
    candidates: isolatedList.slice(0, 8),
    searchedQueries,
  };
}

export async function fetchWebGlasswareImageAsDataUrl(url: string): Promise<{
  dataUrl: string;
  mimeType: string;
  bytes?: number;
}> {
  const hostname = getRuntimeHostname();
  if (!shouldAttemptConfiguredExpressApi(hostname)) {
    throw new Error('جلب الصور الخارجية يتطلب تشغيل المنصة عبر خادم التطبيق الكامل (API Backend).');
  }

  let token = '';
  try {
    if (auth?.currentUser) {
      token = await auth.currentUser.getIdToken();
    }
  } catch { /* ignore token retrieval failure */ }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(resolveExpressApiUrl('/api/glassware/fetch-web-image'), {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify({ url: (url || '').trim() }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.dataUrl) {
    if (res.status === 401) {
      throw new AiServiceError(formatGeminiHttpError(401, payload?.error, isStaticHostingHostname(hostname), payload?.code), {
        code: 'UNAUTHENTICATED',
        statusCode: 401,
      });
    }
    throw new Error(payload?.error || `تعذر جلب الصورة من الرابط المحدد (HTTP ${res.status}).`);
  }

  return {
    dataUrl: String(payload.dataUrl),
    mimeType: String(payload.mimeType || 'image/jpeg'),
    bytes: typeof payload.bytes === 'number' ? payload.bytes : undefined,
  };
}



