import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { GoogleGenAI } from '@google/genai';
import { getAdminFirestore } from './firebase-admin.ts';
import {
  classifyGeminiApiError,
  decryptApiKey,
  EncryptedApiKeyEnvelope,
  encryptApiKey,
  validateGeminiApiKeyFormat,
} from './aiKeyCrypto.ts';

const USER_AI_SECRETS_COLLECTION = 'user_ai_secrets';

export type AiKeySource = 'personal' | 'shared' | 'none';

export interface UserAiKeyStatus {
  hasPersonalKey: boolean;
  keyLast4: string | null;
  verifiedAt: string | null;
  updatedAt: string | null;
  sharedFallbackAvailable: boolean;
  keySource: AiKeySource;
}

export interface UserAiKeyTestResult {
  ok: boolean;
  keySource: 'personal' | 'shared';
  keyLast4: string | null;
  modelUsed: string;
  latencyMs: number;
  verifiedAt: string | null;
}

export class VaultHttpError extends Error {
  statusCode: number;
  code: string;
  keySource?: AiKeySource;

  constructor(statusCode: number, code: string, message: string, keySource?: AiKeySource) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.keySource = keySource;
  }
}

function getSharedGeminiKey(): string {
  return (process.env.API_KEY || process.env.GEMINI_API_KEY || '').trim();
}

function getEncryptionSecret(): string {
  return (process.env.AI_KEY_ENCRYPTION_SECRET || '').trim();
}

function formatFirestoreTimestamp(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof (value as { toDate?: () => Date }).toDate === 'function') {
    try {
      return (value as { toDate: () => Date }).toDate().toISOString();
    } catch {
      return null;
    }
  }
  if (typeof value === 'string') return value;
  return null;
}

export function isVaultInfraUnavailableError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err || '')).toLowerCase();
  const code = String((err as { code?: unknown })?.code ?? '').toLowerCase();
  return (
    code === '7' ||
    code === 'permission-denied' ||
    code === 'unauthenticated' ||
    msg.includes('could not load the default credentials') ||
    msg.includes('unable to detect a project id') ||
    msg.includes('permission_denied') ||
    msg.includes('missing or insufficient permissions') ||
    msg.includes('metadata server') ||
    msg.includes('ai_key_encryption_secret is missing')
  );
}

function buildStatusFromDoc(data: Record<string, any> | undefined): UserAiKeyStatus {
  const sharedFallbackAvailable = Boolean(getSharedGeminiKey());
  if (!data || !data.encryptedKey) {
    return {
      hasPersonalKey: false,
      keyLast4: null,
      verifiedAt: null,
      updatedAt: null,
      sharedFallbackAvailable,
      keySource: sharedFallbackAvailable ? 'shared' : 'none',
    };
  }

  return {
    hasPersonalKey: true,
    keyLast4: typeof data.keyLast4 === 'string' ? data.keyLast4 : null,
    verifiedAt: formatFirestoreTimestamp(data.verifiedAt),
    updatedAt: formatFirestoreTimestamp(data.updatedAt),
    sharedFallbackAvailable,
    keySource: 'personal',
  };
}

export async function getUserAiKeyStatus(uid: string): Promise<UserAiKeyStatus> {
  try {
    const db = getAdminFirestore();
    const snap = await db.collection(USER_AI_SECRETS_COLLECTION).doc(uid).get();
    return buildStatusFromDoc(snap.exists ? (snap.data() as Record<string, any>) : undefined);
  } catch (err) {
    if (isVaultInfraUnavailableError(err)) {
      throw new VaultHttpError(
        503,
        'VAULT_DELEGATE_TO_FUNCTIONS',
        'الخادم الحالي لا يمتلك صلاحية الوصول المباشر إلى خزنة المفاتيح؛ يتم التحويل عبر Firebase Functions.'
      );
    }
    throw err;
  }
}

export async function saveUserAiKey(uid: string, rawApiKey: string): Promise<UserAiKeyStatus> {
  const validation = validateGeminiApiKeyFormat(rawApiKey);
  if (!validation.valid) {
    throw new VaultHttpError(400, 'INVALID_KEY_FORMAT', validation.error || 'صيغة المفتاح غير صالحة.');
  }

  const secret = getEncryptionSecret();
  if (secret.length < 16) {
    throw new VaultHttpError(
      503,
      'VAULT_DELEGATE_TO_FUNCTIONS',
      'مفتاح التشفير AI_KEY_ENCRYPTION_SECRET غير مهيأ على الخادم المحلي.'
    );
  }

  const envelope = encryptApiKey(validation.cleaned, secret);

  try {
    const db = getAdminFirestore();
    await db
      .collection(USER_AI_SECRETS_COLLECTION)
      .doc(uid)
      .set(
        {
          uid,
          encryptedKey: envelope.encryptedKey,
          iv: envelope.iv,
          authTag: envelope.authTag,
          keyLast4: envelope.keyLast4,
          keyVersion: envelope.keyVersion,
          verifiedAt: null,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

    return {
      hasPersonalKey: true,
      keyLast4: envelope.keyLast4,
      verifiedAt: null,
      updatedAt: new Date().toISOString(),
      sharedFallbackAvailable: Boolean(getSharedGeminiKey()),
      keySource: 'personal',
    };
  } catch (err) {
    if (isVaultInfraUnavailableError(err)) {
      throw new VaultHttpError(
        503,
        'VAULT_DELEGATE_TO_FUNCTIONS',
        'تعذر حفظ المفتاح المشفر مباشرة من خادم المعاينة؛ يتم التحويل عبر Firebase Functions.'
      );
    }
    throw err;
  }
}

export async function deleteUserAiKey(uid: string): Promise<UserAiKeyStatus> {
  try {
    const db = getAdminFirestore();
    await db.collection(USER_AI_SECRETS_COLLECTION).doc(uid).delete();
    const sharedFallbackAvailable = Boolean(getSharedGeminiKey());
    return {
      hasPersonalKey: false,
      keyLast4: null,
      verifiedAt: null,
      updatedAt: null,
      sharedFallbackAvailable,
      keySource: sharedFallbackAvailable ? 'shared' : 'none',
    };
  } catch (err) {
    if (isVaultInfraUnavailableError(err)) {
      throw new VaultHttpError(
        503,
        'VAULT_DELEGATE_TO_FUNCTIONS',
        'تعذر حذف المفتاح مباشرة من خادم المعاينة؛ يتم التحويل عبر Firebase Functions.'
      );
    }
    throw err;
  }
}

async function runGeminiConnectivityProbe(apiKey: string): Promise<{ modelUsed: string; latencyMs: number }> {
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const probeModels = ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'];
  const startedAt = Date.now();
  let lastError: unknown = null;

  for (const currentModel of probeModels) {
    try {
      await ai.models.generateContent({
        model: currentModel,
        contents: 'Reply with OK',
        config: {
          maxOutputTokens: 8,
        },
      });
      return {
        modelUsed: currentModel,
        latencyMs: Math.max(1, Date.now() - startedAt),
      };
    } catch (err) {
      lastError = err;
      const classified = classifyGeminiApiError(err, 'personal');
      if (classified.code === 'AI_SERVICE_BUSY') {
        continue;
      }
      break;
    }
  }

  throw lastError;
}

export async function testUserAiKey(uid: string, candidateApiKey?: string): Promise<UserAiKeyTestResult> {
  const trimmedCandidate = typeof candidateApiKey === 'string' ? candidateApiKey.trim() : '';

  if (trimmedCandidate) {
    const validation = validateGeminiApiKeyFormat(trimmedCandidate);
    if (!validation.valid) {
      throw new VaultHttpError(400, 'INVALID_KEY_FORMAT', validation.error || 'صيغة المفتاح غير صالحة.', 'personal');
    }

    try {
      const probe = await runGeminiConnectivityProbe(validation.cleaned);
      return {
        ok: true,
        keySource: 'personal',
        keyLast4: validation.cleaned.slice(-4),
        modelUsed: probe.modelUsed,
        latencyMs: probe.latencyMs,
        verifiedAt: new Date().toISOString(),
      };
    } catch (err) {
      const classified = classifyGeminiApiError(err, 'personal');
      throw new VaultHttpError(classified.statusCode, classified.code, classified.messageAr, 'personal');
    }
  }

  let docData: Record<string, any> | undefined;
  try {
    const db = getAdminFirestore();
    const snap = await db.collection(USER_AI_SECRETS_COLLECTION).doc(uid).get();
    docData = snap.exists ? (snap.data() as Record<string, any>) : undefined;
  } catch (err) {
    if (isVaultInfraUnavailableError(err)) {
      throw new VaultHttpError(
        503,
        'VAULT_DELEGATE_TO_FUNCTIONS',
        'تعذر قراءة خزنة المفاتيح مباشرة من خادم المعاينة؛ يتم التحويل عبر Firebase Functions.'
      );
    }
    throw err;
  }

  if (docData && docData.encryptedKey) {
    const secret = getEncryptionSecret();
    if (secret.length < 16) {
      throw new VaultHttpError(
        503,
        'VAULT_DELEGATE_TO_FUNCTIONS',
        'مفتاح التشفير AI_KEY_ENCRYPTION_SECRET غير مهيأ على الخادم المحلي.'
      );
    }

    let decrypted: string;
    try {
      decrypted = decryptApiKey(docData as EncryptedApiKeyEnvelope, secret);
    } catch {
      throw new VaultHttpError(
        500,
        'VAULT_DECRYPT_FAILED',
        'تعذر فك تشفير المفتاح المحفوظ. يرجى إعادة حفظ مفتاحك الشخصي.',
        'personal'
      );
    }

    try {
      const probe = await runGeminiConnectivityProbe(decrypted);
      await getAdminFirestore()
        .collection(USER_AI_SECRETS_COLLECTION)
        .doc(uid)
        .set({ verifiedAt: FieldValue.serverTimestamp() }, { merge: true });

      return {
        ok: true,
        keySource: 'personal',
        keyLast4: typeof docData.keyLast4 === 'string' ? docData.keyLast4 : decrypted.slice(-4),
        modelUsed: probe.modelUsed,
        latencyMs: probe.latencyMs,
        verifiedAt: new Date().toISOString(),
      };
    } catch (err) {
      const classified = classifyGeminiApiError(err, 'personal');
      throw new VaultHttpError(classified.statusCode, classified.code, classified.messageAr, 'personal');
    }
  }

  const sharedKey = getSharedGeminiKey();
  if (!sharedKey) {
    throw new VaultHttpError(
      400,
      'NO_KEY_CONFIGURED',
      'لا يوجد مفتاح شخصي محفوظ ولا مفتاح مشترك متاح على الخادم حالياً.',
      'none'
    );
  }

  try {
    const probe = await runGeminiConnectivityProbe(sharedKey);
    return {
      ok: true,
      keySource: 'shared',
      keyLast4: null,
      modelUsed: probe.modelUsed,
      latencyMs: probe.latencyMs,
      verifiedAt: new Date().toISOString(),
    };
  } catch (err) {
    const classified = classifyGeminiApiError(err, 'shared');
    throw new VaultHttpError(classified.statusCode, classified.code, classified.messageAr, 'shared');
  }
}

export async function resolveGeminiKeyForUser(
  uid?: string,
  options?: { preferPersonalKey?: boolean }
): Promise<{ apiKey: string; keySource: 'personal' | 'shared'; keyLast4: string | null }> {
  const sharedKey = getSharedGeminiKey();

  if (uid) {
    try {
      const db = getAdminFirestore();
      const snap = await db.collection(USER_AI_SECRETS_COLLECTION).doc(uid).get();
      if (snap.exists) {
        const data = snap.data() as EncryptedApiKeyEnvelope | undefined;
        if (data?.encryptedKey) {
          const secret = getEncryptionSecret();
          if (secret.length < 16) {
            throw new VaultHttpError(
              503,
              'VAULT_DELEGATE_TO_FUNCTIONS',
              'مفتاح التشفير غير مهيأ على الخادم المحلي؛ يتم استخدام Cloud Functions.'
            );
          }
          const decrypted = decryptApiKey(data, secret);
          return {
            apiKey: decrypted,
            keySource: 'personal',
            keyLast4: data.keyLast4 || decrypted.slice(-4),
          };
        }
      }
    } catch (err) {
      if (err instanceof VaultHttpError) {
        throw err;
      }
      if (isVaultInfraUnavailableError(err)) {
        if (options?.preferPersonalKey || !sharedKey) {
          throw new VaultHttpError(
            503,
            'VAULT_DELEGATE_TO_FUNCTIONS',
            'خادم المعاينة لا يصل إلى خزنة المفاتيح؛ يتم التحويل عبر Firebase Functions.'
          );
        }
        // Gracefully fall back to shared server key on local/preview sandboxes when user has not explicitly flagged personal key
      } else {
        throw new VaultHttpError(
          500,
          'VAULT_DECRYPT_FAILED',
          'تعذر فك تشفير المفتاح الشخصي المحفوظ. يرجى إعادة حفظه أو إزالته في الإعدادات.',
          'personal'
        );
      }
    }
  }

  if (!sharedKey) {
    throw new VaultHttpError(
      500,
      'SHARED_KEY_MISSING',
      'لا يتوفر مفتاح Gemini مشترك على الخادم حالياً. يمكنك ربط مفتاح Gemini الشخصي من الإعدادات أو داخل هذه النافذة.',
      'none'
    );
  }

  return {
    apiKey: sharedKey,
    keySource: 'shared',
    keyLast4: null,
  };
}
