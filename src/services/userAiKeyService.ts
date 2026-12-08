import {
  GoogleAuthProvider,
  linkWithPopup,
  signInWithPopup,
  signInWithRedirect,
  User,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import {
  auth,
  db,
  ensureFraudDefenseInitialized,
  functions as firebaseFunctions,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  AiServiceError,
  isStaticHostingHostname,
  resolveExpressApiUrl,
  shouldAttemptConfiguredExpressApi,
  shouldDelegateExpressToCloudFunctions,
} from '../utils/aiEndpointUtils';
import { getFraudDefenseAuthErrorMessage } from '../utils/fraudDefense';
import { isInIframeSession } from '../utils/authSessionBootstrap';

export type AiKeySource = 'personal' | 'shared' | 'none';
export type AiVaultStorageMode = 'server' | 'client_firestore';

export interface ClientEncryptedAiEnvelope {
  uid: string;
  encryptedKey: string;
  iv: string;
  authTag: string;
  keyLast4: string;
  keyVersion: number;
}

export interface UserAiKeyStatus {
  hasPersonalKey: boolean;
  keyLast4: string | null;
  verifiedAt: string | null;
  updatedAt: string | null;
  sharedFallbackAvailable: boolean;
  keySource: AiKeySource;
  storageMode?: AiVaultStorageMode;
  persistentEncryption?: boolean;
  encryptedEnvelope?: ClientEncryptedAiEnvelope;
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

const USER_AI_SECRETS_COLLECTION = 'user_ai_secrets';

const DEFAULT_UNAUTHENTICATED_STATUS: UserAiKeyStatus = {
  hasPersonalKey: false,
  keyLast4: null,
  verifiedAt: null,
  updatedAt: null,
  sharedFallbackAvailable: true,
  keySource: 'none',
};

let cachedStatus: UserAiKeyStatus | null = null;
let cachedEnvelope: ClientEncryptedAiEnvelope | null = null;
const statusListeners = new Set<(status: UserAiKeyStatus) => void>();

function sanitizeStatusForUi(status: UserAiKeyStatus): UserAiKeyStatus {
  if (!status.encryptedEnvelope) return status;
  const { encryptedEnvelope: _omit, ...rest } = status;
  return rest;
}

function notifyStatusListeners(status: UserAiKeyStatus) {
  const clean = sanitizeStatusForUi(status);
  cachedStatus = clean;
  statusListeners.forEach((listener) => {
    try {
      listener(clean);
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function getCachedUserAiKeyStatus(): UserAiKeyStatus | null {
  return cachedStatus;
}

export function getCachedUserHasPersonalKey(): boolean {
  return Boolean(cachedStatus?.hasPersonalKey);
}

export function subscribeUserAiKeyStatus(
  listener: (status: UserAiKeyStatus) => void
): () => void {
  statusListeners.add(listener);
  if (cachedStatus) {
    listener(cachedStatus);
  }
  return () => {
    statusListeners.delete(listener);
  };
}

export function resetCachedUserAiKeyStatus(): void {
  cachedStatus = null;
  cachedEnvelope = null;
  notifyStatusListeners(DEFAULT_UNAUTHENTICATED_STATUS);
}

function formatFirestoreDate(value: unknown): string | null {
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

function extractClientEnvelopeFromData(
  data: Record<string, unknown> | undefined,
  uid: string
): ClientEncryptedAiEnvelope | null {
  if (!data || typeof data.encryptedKey !== 'string' || !data.iv || !data.authTag) {
    return null;
  }
  return {
    uid,
    encryptedKey: String(data.encryptedKey),
    iv: String(data.iv),
    authTag: String(data.authTag),
    keyLast4: typeof data.keyLast4 === 'string' ? data.keyLast4 : '',
    keyVersion: typeof data.keyVersion === 'number' ? data.keyVersion : 1,
  };
}

function throwHandledFirestoreAiError(
  error: unknown,
  operationType: OperationType,
  path: string,
  fallbackMessage: string
): never {
  try {
    handleFirestoreError(error, operationType, path);
  } catch {
    // Structured error logged via handleFirestoreError; surface clean Arabic message to UI
  }
  throw new AiServiceError(fallbackMessage, {
    code: 'FIRESTORE_VAULT_ERROR',
    statusCode: 403,
  });
}

async function readClientAiSecretDoc(uid: string): Promise<{
  envelope: ClientEncryptedAiEnvelope | null;
  verifiedAt: string | null;
  updatedAt: string | null;
}> {
  const path = `${USER_AI_SECRETS_COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(doc(db, USER_AI_SECRETS_COLLECTION, uid));
    if (!snap.exists()) {
      cachedEnvelope = null;
      return { envelope: null, verifiedAt: null, updatedAt: null };
    }
    const data = snap.data() as Record<string, unknown>;
    const envelope = extractClientEnvelopeFromData(data, uid);
    cachedEnvelope = envelope;
    return {
      envelope,
      verifiedAt: formatFirestoreDate(data.verifiedAt),
      updatedAt: formatFirestoreDate(data.updatedAt),
    };
  } catch (error) {
    throwHandledFirestoreAiError(
      error,
      OperationType.GET,
      path,
      'تعذر قراءة سجل المفتاح الشخصي من قاعدة البيانات. يرجى التأكد من تحديث قواعد الأمان.'
    );
  }
}

async function writeClientAiSecretDoc(envelope: ClientEncryptedAiEnvelope): Promise<void> {
  const path = `${USER_AI_SECRETS_COLLECTION}/${envelope.uid}`;
  try {
    await setDoc(doc(db, USER_AI_SECRETS_COLLECTION, envelope.uid), {
      uid: envelope.uid,
      encryptedKey: envelope.encryptedKey,
      iv: envelope.iv,
      authTag: envelope.authTag,
      keyLast4: envelope.keyLast4,
      keyVersion: envelope.keyVersion,
      verifiedAt: null,
      updatedAt: serverTimestamp(),
    });
    cachedEnvelope = envelope;
  } catch (error) {
    throwHandledFirestoreAiError(
      error,
      OperationType.WRITE,
      path,
      'تعذر حفظ المفتاح المشفر في قاعدة البيانات. يرجى التحقق من تسجيل الدخول وصلاحيات Firestore.'
    );
  }
}

async function markClientAiSecretVerified(uid: string): Promise<void> {
  try {
    await updateDoc(doc(db, USER_AI_SECRETS_COLLECTION, uid), {
      verifiedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal if rule/document wasn't synced yet
  }
}

async function deleteClientAiSecretDoc(uid: string): Promise<void> {
  const path = `${USER_AI_SECRETS_COLLECTION}/${uid}`;
  try {
    await deleteDoc(doc(db, USER_AI_SECRETS_COLLECTION, uid));
    cachedEnvelope = null;
  } catch (error) {
    throwHandledFirestoreAiError(
      error,
      OperationType.DELETE,
      path,
      'تعذر حذف المفتاح الشخصي من قاعدة البيانات.'
    );
  }
}

export async function getUserAiKeyEnvelopeForRequest(): Promise<ClientEncryptedAiEnvelope | null> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    cachedEnvelope = null;
    return null;
  }
  if (cachedEnvelope && cachedEnvelope.uid === uid) {
    return cachedEnvelope;
  }
  try {
    const res = await readClientAiSecretDoc(uid);
    return res.envelope;
  } catch {
    return null;
  }
}

export function validateGeminiApiKeyFormatClient(rawKey: string): {
  valid: boolean;
  cleaned: string;
  error?: string;
} {
  const cleaned = typeof rawKey === 'string' ? rawKey.trim() : '';
  if (!cleaned) {
    return { valid: false, cleaned: '', error: 'يرجى إدخال مفتاح Gemini API أولاً.' };
  }
  if (/\s/.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      error: 'يجب ألا يحتوي مفتاح API على مسافات أو أسطر جديدة.',
    };
  }
  if (!/^[\x21-\x7E]{12,512}$/.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      error: 'صيغة مفتاح API غير صالحة: يجب أن يتكون المفتاح من 12 محرفاً على الأقل بدون رموز غير صالحة.',
    };
  }
  return { valid: true, cleaned };
}

function getRuntimeHostname(): string {
  return typeof window !== 'undefined' && window.location ? window.location.hostname : '';
}

function mapCallableError(err: unknown, isStaticHost: boolean): AiServiceError {
  const anyErr = err as {
    code?: string;
    message?: string;
    details?: { code?: string; keySource?: AiKeySource };
  } | null;

  const fbCode = String(anyErr?.code || '').toLowerCase();
  const detailCode = anyErr?.details?.code;
  const keySource = anyErr?.details?.keySource;
  const msg = String(anyErr?.message || '').replace(/^FirebaseError:\s*/i, '').trim();
  const msgLower = msg.toLowerCase();

  if (fbCode.includes('unauthenticated')) {
    return new AiServiceError('يرجى تسجيل الدخول أولاً لإدارة مفتاح Gemini الشخصي.', {
      code: 'UNAUTHENTICATED',
      statusCode: 401,
    });
  }
  if (fbCode.includes('invalid-argument')) {
    return new AiServiceError(msg || 'بيانات المفتاح غير صالحة.', {
      code: detailCode || 'USER_KEY_INVALID',
      keySource,
      statusCode: 400,
    });
  }
  if (fbCode.includes('resource-exhausted')) {
    return new AiServiceError(msg || 'تم تجاوز الحصة المسموحة للمفتاح مؤقتاً (429).', {
      code: detailCode || 'KEY_QUOTA_EXCEEDED',
      keySource,
      statusCode: 429,
    });
  }
  if (fbCode.includes('failed-precondition')) {
    return new AiServiceError(msg || 'خدمة المفاتيح السحابية غير مهيأة بالكامل بعد.', {
      code: detailCode || 'ENCRYPTION_NOT_CONFIGURED',
      keySource,
      statusCode: 503,
    });
  }
  if (
    fbCode.includes('not-found') ||
    fbCode.includes('internal') ||
    fbCode.includes('unavailable') ||
    msgLower === 'internal' ||
    msgLower.includes('cors') ||
    msgLower.includes('failed to fetch')
  ) {
    return new AiServiceError(
      isStaticHost
        ? 'تعذر الوصول إلى دالة Firebase السحابية (manageUserAiKey). يرجى نشر Firebase Functions للمشروع أو فتح المنصة عبر رابط الخادم الكامل.'
        : 'تعذر الوصول إلى دالة Firebase السحابية (manageUserAiKey) لأنها غير منشورة أو غير متاحة حالياً.',
      { code: 'FUNCTIONS_UNAVAILABLE', statusCode: 503 }
    );
  }
  return new AiServiceError(msg || 'تعذر تنفيذ العملية على مفتاح Gemini الشخصي.', {
    code: detailCode || 'VAULT_ERROR',
    keySource,
    statusCode: 500,
  });
}

async function invokeManageUserAiKeyCallable<T>(payload: {
  action: 'status' | 'save' | 'test' | 'delete';
  apiKey?: string;
}): Promise<T> {
  if (!auth.currentUser) {
    throw new AiServiceError('يرجى تسجيل الدخول أولاً.', {
      code: 'UNAUTHENTICATED',
      statusCode: 401,
    });
  }
  const callable = httpsCallable<typeof payload, T>(firebaseFunctions, 'manageUserAiKey');
  try {
    const response = await callable(payload);
    return response.data;
  } catch (err) {
    throw mapCallableError(err, isStaticHostingHostname(getRuntimeHostname()));
  }
}

async function callExpressKeyEndpoint<T>(
  method: 'GET' | 'PUT' | 'POST' | 'DELETE',
  path: string,
  body?: Record<string, unknown>
): Promise<{ delegateToFunctions: boolean; data?: T }> {
  const user = auth.currentUser;
  const token = user ? await user.getIdToken().catch(() => '') : '';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(resolveExpressApiUrl(path), {
    method,
    headers,
    credentials: 'include',
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await res.json().catch(() => ({})) : {};

  if (res.ok && isJson) {
    return { delegateToFunctions: false, data: payload as T };
  }

  if (shouldDelegateExpressToCloudFunctions(res.status, payload?.code, isJson)) {
    return { delegateToFunctions: true };
  }

  throw new AiServiceError(payload?.error || `فشل الطلب (HTTP ${res.status})`, {
    code: payload?.code,
    keySource: payload?.keySource,
    statusCode: res.status,
  });
}

export async function getUserAiKeyStatus(): Promise<UserAiKeyStatus> {
  const user = auth.currentUser;
  if (!user) {
    resetCachedUserAiKeyStatus();
    return DEFAULT_UNAUTHENTICATED_STATUS;
  }

  const hostname = getRuntimeHostname();
  if (shouldAttemptConfiguredExpressApi(hostname)) {
    try {
      const expressRes = await callExpressKeyEndpoint<UserAiKeyStatus>('GET', '/api/user/ai-key');
      if (!expressRes.delegateToFunctions && expressRes.data) {
        if (expressRes.data.storageMode === 'client_firestore') {
          const clientDoc = await readClientAiSecretDoc(user.uid);
          const merged: UserAiKeyStatus = {
            hasPersonalKey: Boolean(clientDoc.envelope),
            keyLast4: clientDoc.envelope?.keyLast4 || null,
            verifiedAt: clientDoc.verifiedAt,
            updatedAt: clientDoc.updatedAt,
            sharedFallbackAvailable: expressRes.data.sharedFallbackAvailable,
            keySource: clientDoc.envelope
              ? 'personal'
              : expressRes.data.sharedFallbackAvailable
                ? 'shared'
                : 'none',
            storageMode: 'client_firestore',
            persistentEncryption: expressRes.data.persistentEncryption,
          };
          notifyStatusListeners(merged);
          return merged;
        }
        notifyStatusListeners(expressRes.data);
        return expressRes.data;
      }
    } catch (err) {
      if (err instanceof AiServiceError && (err.statusCode === 401 || err.code === 'FIRESTORE_VAULT_ERROR')) {
        throw err;
      }
      // Fall through cleanly to Firebase Functions callable / client Firestore check
    }
  }

  try {
    const fbStatus = await invokeManageUserAiKeyCallable<UserAiKeyStatus>({ action: 'status' });
    notifyStatusListeners(fbStatus);
    return fbStatus;
  } catch (callableErr) {
    // On static hosts where Cloud Functions aren't deployed yet, still read saved key metadata from Firestore if present
    try {
      const clientDoc = await readClientAiSecretDoc(user.uid);
      if (clientDoc.envelope) {
        const localStatus: UserAiKeyStatus = {
          hasPersonalKey: true,
          keyLast4: clientDoc.envelope.keyLast4 || null,
          verifiedAt: clientDoc.verifiedAt,
          updatedAt: clientDoc.updatedAt,
          sharedFallbackAvailable: false,
          keySource: 'personal',
          storageMode: 'client_firestore',
        };
        notifyStatusListeners(localStatus);
        return localStatus;
      }
    } catch {
      // Ignore fallback read failure and rethrow original callable error
    }
    throw callableErr;
  }
}

export async function saveUserAiKey(rawApiKey: string): Promise<UserAiKeyStatus> {
  const validation = validateGeminiApiKeyFormatClient(rawApiKey);
  if (!validation.valid) {
    throw new AiServiceError(validation.error || 'صيغة المفتاح غير صالحة.', {
      code: 'INVALID_KEY_FORMAT',
      statusCode: 400,
    });
  }

  const hostname = getRuntimeHostname();
  if (shouldAttemptConfiguredExpressApi(hostname)) {
    const expressRes = await callExpressKeyEndpoint<UserAiKeyStatus>('PUT', '/api/user/ai-key', {
      apiKey: validation.cleaned,
    });
    if (!expressRes.delegateToFunctions && expressRes.data) {
      if (expressRes.data.storageMode === 'client_firestore' && expressRes.data.encryptedEnvelope) {
        await writeClientAiSecretDoc(expressRes.data.encryptedEnvelope);
      }
      const clean = sanitizeStatusForUi(expressRes.data);
      notifyStatusListeners(clean);
      return clean;
    }
  }

  const fbStatus = await invokeManageUserAiKeyCallable<UserAiKeyStatus>({
    action: 'save',
    apiKey: validation.cleaned,
  });
  notifyStatusListeners(fbStatus);
  return fbStatus;
}

export async function testUserAiKey(candidateApiKey?: string): Promise<UserAiKeyTestResult> {
  const trimmed = typeof candidateApiKey === 'string' ? candidateApiKey.trim() : '';
  if (trimmed) {
    const validation = validateGeminiApiKeyFormatClient(trimmed);
    if (!validation.valid) {
      throw new AiServiceError(validation.error || 'صيغة المفتاح غير صالحة.', {
        code: 'INVALID_KEY_FORMAT',
        statusCode: 400,
      });
    }
  }

  const hostname = getRuntimeHostname();
  if (shouldAttemptConfiguredExpressApi(hostname)) {
    const body: Record<string, unknown> = {};
    if (trimmed) {
      body.apiKey = trimmed;
    } else {
      const envelope = await getUserAiKeyEnvelopeForRequest();
      if (envelope) {
        body.encryptedEnvelope = envelope;
      }
    }

    const expressRes = await callExpressKeyEndpoint<UserAiKeyTestResult>(
      'POST',
      '/api/user/ai-key/test',
      body
    );
    if (!expressRes.delegateToFunctions && expressRes.data) {
      if (!trimmed && expressRes.data.ok && expressRes.data.keySource === 'personal') {
        if (expressRes.data.storageMode === 'client_firestore' && auth.currentUser?.uid) {
          await markClientAiSecretVerified(auth.currentUser.uid);
        }
        await getUserAiKeyStatus().catch((): null => null);
      }
      return expressRes.data;
    }
  }

  const fbTest = await invokeManageUserAiKeyCallable<UserAiKeyTestResult>({
    action: 'test',
    ...(trimmed ? { apiKey: trimmed } : {}),
  });
  if (!trimmed) {
    await getUserAiKeyStatus().catch((): null => null);
  }
  return fbTest;
}

export async function deleteUserAiKey(): Promise<UserAiKeyStatus> {
  const user = auth.currentUser;
  const hostname = getRuntimeHostname();
  if (shouldAttemptConfiguredExpressApi(hostname)) {
    const expressRes = await callExpressKeyEndpoint<UserAiKeyStatus>('DELETE', '/api/user/ai-key');
    if (!expressRes.delegateToFunctions && expressRes.data) {
      if (expressRes.data.storageMode === 'client_firestore' && user?.uid) {
        await deleteClientAiSecretDoc(user.uid);
      } else {
        cachedEnvelope = null;
      }
      notifyStatusListeners(expressRes.data);
      return expressRes.data;
    }
  }

  const fbStatus = await invokeManageUserAiKeyCallable<UserAiKeyStatus>({ action: 'delete' });
  cachedEnvelope = null;
  notifyStatusListeners(fbStatus);
  return fbStatus;
}

function mapGoogleAuthError(err: unknown): string {
  const errObj = err as { code?: unknown; message?: unknown } | null;
  const code = String(errObj?.code || '').toLowerCase();
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'تم إغلاق نافذة تسجيل الدخول عبر Google قبل إتمام العملية.';
  }
  if (code === 'auth/credential-already-in-use') {
    return 'حساب Google هذا مرتبط بالفعل بمستخدم آخر.';
  }
  if (code === 'auth/unauthorized-domain') {
    const host = getRuntimeHostname() || 'هذا النطاق';
    return `النطاق (${host}) غير مضاف بعد إلى Authorized Domains في Firebase Authentication.`;
  }
  const fraudMsg = getFraudDefenseAuthErrorMessage(err, getRuntimeHostname());
  const errMsg = typeof errObj?.message === 'string' ? errObj.message : '';
  return fraudMsg || errMsg || 'تعذر إتمام المصادقة عبر Google حالياً.';
}

export async function signInWithGoogleForAI(forceRedirect = false): Promise<User | null> {
  await ensureFraudDefenseInitialized();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    if (forceRedirect && !isInIframeSession()) {
      await signInWithRedirect(auth, provider);
      return null;
    }
    try {
      const cred = await signInWithPopup(auth, provider);
      await getUserAiKeyStatus().catch((): null => null);
      return cred.user;
    } catch (popupErr: unknown) {
      const popupCode = (popupErr as { code?: unknown } | null)?.code;
      if (popupCode === 'auth/popup-blocked') {
        if (isInIframeSession()) {
          throw new Error('قام المتصفح بحظر النافذة المنبثقة. يرجى السماح بالنوافذ المنبثقة ثم إعادة المحاولة.', { cause: popupErr });
        }
        await signInWithRedirect(auth, provider);
        return null;
      }
      throw popupErr;
    }
  } catch (err: unknown) {
    throw new Error(mapGoogleAuthError(err), { cause: err });
  }
}

export async function linkGoogleAccountForAI(): Promise<User> {
  if (!auth.currentUser) {
    throw new Error('يرجى تسجيل الدخول أولاً قبل ربط حساب Google.');
  }
  await ensureFraudDefenseInitialized();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const cred = await linkWithPopup(auth.currentUser, provider);
    await getUserAiKeyStatus().catch((): null => null);
    return cred.user;
  } catch (err: unknown) {
    throw new Error(mapGoogleAuthError(err), { cause: err });
  }
}
