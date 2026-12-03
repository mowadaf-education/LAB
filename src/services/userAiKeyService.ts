import {
  GoogleAuthProvider,
  linkWithPopup,
  signInWithPopup,
  signInWithRedirect,
  User,
} from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import {
  auth,
  ensureFraudDefenseInitialized,
  functions as firebaseFunctions,
} from '../firebase';
import {
  AiServiceError,
  isStaticHostingHostname,
  shouldAttemptExpressEndpoint,
  shouldDelegateExpressToCloudFunctions,
} from '../utils/aiEndpointUtils';
import { getFraudDefenseAuthErrorMessage } from '../utils/fraudDefense';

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

const DEFAULT_UNAUTHENTICATED_STATUS: UserAiKeyStatus = {
  hasPersonalKey: false,
  keyLast4: null,
  verifiedAt: null,
  updatedAt: null,
  sharedFallbackAvailable: true,
  keySource: 'none',
};

let cachedStatus: UserAiKeyStatus | null = null;
const statusListeners = new Set<(status: UserAiKeyStatus) => void>();

function notifyStatusListeners(status: UserAiKeyStatus) {
  cachedStatus = status;
  statusListeners.forEach((listener) => {
    try {
      listener(status);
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
  notifyStatusListeners(DEFAULT_UNAUTHENTICATED_STATUS);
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
  if (fbCode.includes('not-found') || msg.toLowerCase().includes('cors') || msg.toLowerCase().includes('failed to fetch')) {
    return new AiServiceError(
      isStaticHost
        ? 'تعذر الوصول إلى دالة Firebase السحابية (manageUserAiKey). تأكد من نشر Firebase Functions للمشروع.'
        : 'تعذر الوصول إلى خدمة المفاتيح الخلفية.',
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
  if (!user) {
    throw new AiServiceError('يرجى تسجيل الدخول أولاً.', {
      code: 'UNAUTHENTICATED',
      statusCode: 401,
    });
  }

  const token = await user.getIdToken();
  const res = await fetch(path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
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
  if (!auth.currentUser) {
    resetCachedUserAiKeyStatus();
    return DEFAULT_UNAUTHENTICATED_STATUS;
  }

  const hostname = getRuntimeHostname();
  if (shouldAttemptExpressEndpoint(hostname)) {
    try {
      const expressRes = await callExpressKeyEndpoint<UserAiKeyStatus>('GET', '/api/user/ai-key');
      if (!expressRes.delegateToFunctions && expressRes.data) {
        notifyStatusListeners(expressRes.data);
        return expressRes.data;
      }
    } catch (err) {
      if (err instanceof AiServiceError && err.statusCode === 401) {
        throw err;
      }
      // Fall through cleanly to Firebase Functions callable
    }
  }

  const fbStatus = await invokeManageUserAiKeyCallable<UserAiKeyStatus>({ action: 'status' });
  notifyStatusListeners(fbStatus);
  return fbStatus;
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
  if (shouldAttemptExpressEndpoint(hostname)) {
    const expressRes = await callExpressKeyEndpoint<UserAiKeyStatus>('PUT', '/api/user/ai-key', {
      apiKey: validation.cleaned,
    });
    if (!expressRes.delegateToFunctions && expressRes.data) {
      notifyStatusListeners(expressRes.data);
      return expressRes.data;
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
  if (shouldAttemptExpressEndpoint(hostname)) {
    const expressRes = await callExpressKeyEndpoint<UserAiKeyTestResult>(
      'POST',
      '/api/user/ai-key/test',
      trimmed ? { apiKey: trimmed } : {}
    );
    if (!expressRes.delegateToFunctions && expressRes.data) {
      if (!trimmed) {
        await getUserAiKeyStatus().catch(() => null);
      }
      return expressRes.data;
    }
  }

  const fbTest = await invokeManageUserAiKeyCallable<UserAiKeyTestResult>({
    action: 'test',
    ...(trimmed ? { apiKey: trimmed } : {}),
  });
  if (!trimmed) {
    await getUserAiKeyStatus().catch(() => null);
  }
  return fbTest;
}

export async function deleteUserAiKey(): Promise<UserAiKeyStatus> {
  const hostname = getRuntimeHostname();
  if (shouldAttemptExpressEndpoint(hostname)) {
    const expressRes = await callExpressKeyEndpoint<UserAiKeyStatus>('DELETE', '/api/user/ai-key');
    if (!expressRes.delegateToFunctions && expressRes.data) {
      notifyStatusListeners(expressRes.data);
      return expressRes.data;
    }
  }

  const fbStatus = await invokeManageUserAiKeyCallable<UserAiKeyStatus>({ action: 'delete' });
  notifyStatusListeners(fbStatus);
  return fbStatus;
}

function mapGoogleAuthError(err: any): string {
  const code = String(err?.code || '').toLowerCase();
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
  return fraudMsg || err?.message || 'تعذر إتمام المصادقة عبر Google حالياً.';
}

export async function signInWithGoogleForAI(forceRedirect = false): Promise<User | null> {
  await ensureFraudDefenseInitialized();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    if (forceRedirect) {
      await signInWithRedirect(auth, provider);
      return null;
    }
    try {
      const cred = await signInWithPopup(auth, provider);
      await getUserAiKeyStatus().catch(() => null);
      return cred.user;
    } catch (popupErr: any) {
      if (popupErr?.code === 'auth/popup-blocked') {
        await signInWithRedirect(auth, provider);
        return null;
      }
      throw popupErr;
    }
  } catch (err: any) {
    throw new Error(mapGoogleAuthError(err));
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
    await getUserAiKeyStatus().catch(() => null);
    return cred.user;
  } catch (err: any) {
    throw new Error(mapGoogleAuthError(err));
  }
}
