import crypto from 'node:crypto';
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
export type AiVaultStorageMode = 'server' | 'client_firestore';

export interface UserAiKeyStatus {
  hasPersonalKey: boolean;
  keyLast4: string | null;
  verifiedAt: string | null;
  updatedAt: string | null;
  sharedFallbackAvailable: boolean;
  keySource: AiKeySource;
  storageMode?: AiVaultStorageMode;
  persistentEncryption?: boolean;
  needsResave?: boolean;
  encryptedEnvelope?: EncryptedApiKeyEnvelope & { uid: string };
}

export interface UserAiKeyVerifyResult {
  hasPersonalKey: boolean;
  decryptable: boolean;
  needsResave: boolean;
  persistentEncryption: boolean;
  storageMode: AiVaultStorageMode;
}

export interface UserAiKeyTestResult {
  ok: boolean;
  keySource: 'personal' | 'shared';
  keyLast4: string | null;
  modelUsed: string;
  latencyMs: number;
  verifiedAt: string | null;
  storageMode?: AiVaultStorageMode;
}

export class VaultHttpError extends Error {
  statusCode: number;
  code: string;
  keySource?: AiKeySource;
  canDelegateToFunctions?: boolean;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    keySource?: AiKeySource,
    canDelegateToFunctions = false
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.keySource = keySource;
    this.canDelegateToFunctions = canDelegateToFunctions;
  }
}

let ephemeralServerSecret: string | null = null;
let loggedEphemeralWarning = false;

function getSharedGeminiKey(): string {
  return (process.env.API_KEY || process.env.GEMINI_API_KEY || '').trim();
}

function getEncryptionSecret(): { secret: string; isEphemeral: boolean } {
  const configured = (process.env.AI_KEY_ENCRYPTION_SECRET || '').trim();
  if (configured.length >= 16) {
    return { secret: configured, isEphemeral: false };
  }
  if (!ephemeralServerSecret) {
    ephemeralServerSecret = crypto.randomBytes(32).toString('hex');
  }
  if (!loggedEphemeralWarning) {
    loggedEphemeralWarning = true;
    console.warn(
      '[AI Key Vault] AI_KEY_ENCRYPTION_SECRET is not configured; using an in-memory ephemeral encryption key for this server session.'
    );
  }
  return { secret: ephemeralServerSecret, isEphemeral: true };
}

function canDecryptEnvelopeWithSecret(envelope: EncryptedApiKeyEnvelope, secret: string): boolean {
  try {
    const plain = decryptApiKey(envelope, secret);
    return Boolean(plain);
  } catch {
    return false;
  }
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
    msg.includes('metadata server')
  );
}

export function sanitizeClientEncryptedEnvelope(
  raw: unknown,
  expectedUid?: string
): EncryptedApiKeyEnvelope | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.uid === 'string' && expectedUid && obj.uid !== expectedUid) {
    return null;
  }
  const encryptedKey = typeof obj.encryptedKey === 'string' ? obj.encryptedKey.trim() : '';
  const iv = typeof obj.iv === 'string' ? obj.iv.trim() : '';
  const authTag = typeof obj.authTag === 'string' ? obj.authTag.trim() : '';
  const keyLast4 = typeof obj.keyLast4 === 'string' ? obj.keyLast4.trim() : '';
  const keyVersion = typeof obj.keyVersion === 'number' ? obj.keyVersion : Number(obj.keyVersion);

  if (
    encryptedKey.length < 16 ||
    encryptedKey.length > 2048 ||
    iv.length < 12 ||
    iv.length > 64 ||
    authTag.length < 16 ||
    authTag.length > 64 ||
    keyLast4.length !== 4 ||
    !Number.isInteger(keyVersion) ||
    keyVersion < 1 ||
    keyVersion > 10
  ) {
    return null;
  }

  return {
    encryptedKey,
    iv,
    authTag,
    keyLast4,
    keyVersion,
  };
}

function buildStatusFromDoc(
  data: Record<string, any> | undefined,
  persistentEncryption: boolean,
  secret: string
): UserAiKeyStatus {
  const sharedFallbackAvailable = Boolean(getSharedGeminiKey());
  if (!data || !data.encryptedKey) {
    return {
      hasPersonalKey: false,
      keyLast4: null,
      verifiedAt: null,
      updatedAt: null,
      sharedFallbackAvailable,
      keySource: sharedFallbackAvailable ? 'shared' : 'none',
      storageMode: 'server',
      persistentEncryption,
      needsResave: false,
    };
  }

  const decryptable = canDecryptEnvelopeWithSecret(data as EncryptedApiKeyEnvelope, secret);

  return {
    hasPersonalKey: true,
    keyLast4: typeof data.keyLast4 === 'string' ? data.keyLast4 : null,
    verifiedAt: formatFirestoreTimestamp(data.verifiedAt),
    updatedAt: formatFirestoreTimestamp(data.updatedAt),
    sharedFallbackAvailable,
    keySource: decryptable ? 'personal' : sharedFallbackAvailable ? 'shared' : 'personal',
    storageMode: 'server',
    persistentEncryption,
    needsResave: !decryptable,
  };
}

export async function getUserAiKeyStatus(uid: string): Promise<UserAiKeyStatus> {
  const { secret, isEphemeral } = getEncryptionSecret();
  const sharedFallbackAvailable = Boolean(getSharedGeminiKey());

  try {
    const db = getAdminFirestore();
    const snap = await db.collection(USER_AI_SECRETS_COLLECTION).doc(uid).get();
    return buildStatusFromDoc(
      snap.exists ? (snap.data() as Record<string, any>) : undefined,
      !isEphemeral,
      secret
    );
  } catch (err) {
    if (isVaultInfraUnavailableError(err)) {
      return {
        hasPersonalKey: false,
        keyLast4: null,
        verifiedAt: null,
        updatedAt: null,
        sharedFallbackAvailable,
        keySource: sharedFallbackAvailable ? 'shared' : 'none',
        storageMode: 'client_firestore',
        persistentEncryption: !isEphemeral,
        needsResave: false,
      };
    }
    throw err;
  }
}

export async function verifyStoredEnvelope(
  uid: string,
  clientEncryptedEnvelope?: unknown
): Promise<UserAiKeyVerifyResult> {
  const { secret, isEphemeral } = getEncryptionSecret();
  let serverDocData: Record<string, any> | undefined;
  let adminAvailable = true;

  try {
    const db = getAdminFirestore();
    const snap = await db.collection(USER_AI_SECRETS_COLLECTION).doc(uid).get();
    serverDocData = snap.exists ? (snap.data() as Record<string, any>) : undefined;
  } catch (err) {
    if (isVaultInfraUnavailableError(err)) {
      adminAvailable = false;
    } else {
      throw err;
    }
  }

  const envelopeToUse: EncryptedApiKeyEnvelope | null =
    serverDocData?.encryptedKey
      ? (serverDocData as EncryptedApiKeyEnvelope)
      : sanitizeClientEncryptedEnvelope(clientEncryptedEnvelope, uid);

  const storageMode: AiVaultStorageMode =
    adminAvailable && serverDocData?.encryptedKey ? 'server' : 'client_firestore';

  if (!envelopeToUse) {
    return {
      hasPersonalKey: false,
      decryptable: false,
      needsResave: false,
      persistentEncryption: !isEphemeral,
      storageMode,
    };
  }

  const decryptable = canDecryptEnvelopeWithSecret(envelopeToUse, secret);
  return {
    hasPersonalKey: true,
    decryptable,
    needsResave: !decryptable,
    persistentEncryption: !isEphemeral,
    storageMode,
  };
}

export async function saveUserAiKey(uid: string, rawApiKey: string): Promise<UserAiKeyStatus> {
  const validation = validateGeminiApiKeyFormat(rawApiKey);
  if (!validation.valid) {
    throw new VaultHttpError(400, 'INVALID_KEY_FORMAT', validation.error || 'صيغة المفتاح غير صالحة.');
  }

  const { secret, isEphemeral } = getEncryptionSecret();
  const envelope = encryptApiKey(validation.cleaned, secret);
  const sharedFallbackAvailable = Boolean(getSharedGeminiKey());
  const nowIso = new Date().toISOString();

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
      updatedAt: nowIso,
      sharedFallbackAvailable,
      keySource: 'personal',
      storageMode: 'server',
      persistentEncryption: !isEphemeral,
      needsResave: false,
    };
  } catch (err) {
    if (isVaultInfraUnavailableError(err)) {
      return {
        hasPersonalKey: true,
        keyLast4: envelope.keyLast4,
        verifiedAt: null,
        updatedAt: nowIso,
        sharedFallbackAvailable,
        keySource: 'personal',
        storageMode: 'client_firestore',
        persistentEncryption: !isEphemeral,
        needsResave: false,
        encryptedEnvelope: {
          uid,
          ...envelope,
        },
      };
    }
    throw err;
  }
}

export async function deleteUserAiKey(uid: string): Promise<UserAiKeyStatus> {
  const { isEphemeral } = getEncryptionSecret();
  const sharedFallbackAvailable = Boolean(getSharedGeminiKey());

  try {
    const db = getAdminFirestore();
    await db.collection(USER_AI_SECRETS_COLLECTION).doc(uid).delete();
    return {
      hasPersonalKey: false,
      keyLast4: null,
      verifiedAt: null,
      updatedAt: null,
      sharedFallbackAvailable,
      keySource: sharedFallbackAvailable ? 'shared' : 'none',
      storageMode: 'server',
      persistentEncryption: !isEphemeral,
      needsResave: false,
    };
  } catch (err) {
    if (isVaultInfraUnavailableError(err)) {
      return {
        hasPersonalKey: false,
        keyLast4: null,
        verifiedAt: null,
        updatedAt: null,
        sharedFallbackAvailable,
        keySource: sharedFallbackAvailable ? 'shared' : 'none',
        storageMode: 'client_firestore',
        persistentEncryption: !isEphemeral,
        needsResave: false,
      };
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

  const probeModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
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

export async function testUserAiKey(
  uid: string,
  candidateApiKey?: string,
  clientEncryptedEnvelope?: unknown
): Promise<UserAiKeyTestResult> {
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

  let serverDocData: Record<string, any> | undefined;
  let adminAvailable = true;
  try {
    const db = getAdminFirestore();
    const snap = await db.collection(USER_AI_SECRETS_COLLECTION).doc(uid).get();
    serverDocData = snap.exists ? (snap.data() as Record<string, any>) : undefined;
  } catch (err) {
    if (isVaultInfraUnavailableError(err)) {
      adminAvailable = false;
    } else {
      throw err;
    }
  }

  const envelopeToUse: EncryptedApiKeyEnvelope | null =
    serverDocData?.encryptedKey
      ? (serverDocData as EncryptedApiKeyEnvelope)
      : sanitizeClientEncryptedEnvelope(clientEncryptedEnvelope, uid);

  const storageMode: AiVaultStorageMode =
    adminAvailable && serverDocData?.encryptedKey ? 'server' : 'client_firestore';

  if (envelopeToUse) {
    const { secret, isEphemeral } = getEncryptionSecret();

    let decrypted: string;
    try {
      decrypted = decryptApiKey(envelopeToUse, secret);
    } catch {
      throw new VaultHttpError(
        500,
        'VAULT_DECRYPT_FAILED',
        'تعذر فك تشفير المفتاح الشخصي المحفوظ. يرجى إعادة حفظه أو إزالته في الإعدادات.',
        'personal',
        isEphemeral
      );
    }

    try {
      const probe = await runGeminiConnectivityProbe(decrypted);
      if (adminAvailable && serverDocData?.encryptedKey) {
        await getAdminFirestore()
          .collection(USER_AI_SECRETS_COLLECTION)
          .doc(uid)
          .set({ verifiedAt: FieldValue.serverTimestamp() }, { merge: true })
          .catch((): null => null);
      }

      return {
        ok: true,
        keySource: 'personal',
        keyLast4: typeof envelopeToUse.keyLast4 === 'string' ? envelopeToUse.keyLast4 : decrypted.slice(-4),
        modelUsed: probe.modelUsed,
        latencyMs: probe.latencyMs,
        verifiedAt: new Date().toISOString(),
        storageMode,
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
  options?: { preferPersonalKey?: boolean; encryptedEnvelope?: unknown }
): Promise<{
  apiKey: string;
  keySource: 'personal' | 'shared';
  keyLast4: string | null;
  vaultDecryptFailed?: boolean;
}> {
  const sharedKey = getSharedGeminiKey();
  let vaultDecryptFailed = false;

  if (uid) {
    let serverEnvelope: EncryptedApiKeyEnvelope | null = null;

    try {
      const db = getAdminFirestore();
      const snap = await db.collection(USER_AI_SECRETS_COLLECTION).doc(uid).get();
      if (snap.exists) {
        const data = snap.data() as EncryptedApiKeyEnvelope | undefined;
        if (data?.encryptedKey) {
          serverEnvelope = data;
        }
      }
    } catch (err) {
      if (!isVaultInfraUnavailableError(err)) {
        throw new VaultHttpError(
          500,
          'VAULT_DECRYPT_FAILED',
          'تعذر فك تشفير المفتاح الشخصي المحفوظ. يرجى إعادة حفظه أو إزالته في الإعدادات.',
          'personal'
        );
      }
    }

    const envelopeToUse = serverEnvelope || sanitizeClientEncryptedEnvelope(options?.encryptedEnvelope, uid);
    if (envelopeToUse) {
      const { secret, isEphemeral } = getEncryptionSecret();
      try {
        const decrypted = decryptApiKey(envelopeToUse, secret);
        return {
          apiKey: decrypted,
          keySource: 'personal',
          keyLast4: envelopeToUse.keyLast4 || decrypted.slice(-4),
        };
      } catch {
        vaultDecryptFailed = true;
        // If this server only has an ephemeral session secret and a shared server key is configured,
        // fall back cleanly to the shared key instead of locking the user out after a server restart.
        if (isEphemeral && sharedKey) {
          return {
            apiKey: sharedKey,
            keySource: 'shared',
            keyLast4: null,
            vaultDecryptFailed: true,
          };
        }
        if (options?.preferPersonalKey || !sharedKey) {
          throw new VaultHttpError(
            500,
            'VAULT_DECRYPT_FAILED',
            'تعذر فك تشفير المفتاح الشخصي المحفوظ. يرجى إعادة حفظه أو إزالته في الإعدادات.',
            'personal',
            isEphemeral
          );
        }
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
    ...(vaultDecryptFailed ? { vaultDecryptFailed: true } : {}),
  };
}
