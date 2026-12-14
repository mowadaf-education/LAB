export const FRAUD_DEFENSE_AUTH_ERROR_CODES = [
  'auth/captcha-check-failed',
  'auth/invalid-recaptcha-token',
  'auth/missing-recaptcha-token',
  'auth/invalid-recaptcha-action',
  'auth/invalid-recaptcha-version',
  'auth/recaptcha-not-enabled',
  'auth/missing-client-type',
  'auth/unauthorized-domain',
  'auth/firebase-app-check-token-is-invalid',
  'auth/too-many-requests',
] as const;

export type FraudDefenseErrorCode = (typeof FRAUD_DEFENSE_AUTH_ERROR_CODES)[number];

export interface RecaptchaSiteKeySources {
  envSiteKey?: string | null;
  configSiteKey?: string | null;
}

/**
 * Resolves the public Google Cloud Identity Platform / reCAPTCHA Enterprise site key.
 * Prefers explicit build-time env override (`VITE_RECAPTCHA_SITE_KEY`) before falling back
 * to `firebase-applet-config.json` `recaptchaSiteKey`.
 */
export function resolveRecaptchaSiteKey(sources: RecaptchaSiteKeySources): string {
  const envKey = typeof sources.envSiteKey === 'string' ? sources.envSiteKey.trim() : '';
  if (envKey) return envKey;

  const configKey = typeof sources.configSiteKey === 'string' ? sources.configSiteKey.trim() : '';
  if (configKey) return configKey;

  return '';
}

export interface AppCheckSiteKeySources {
  envAppCheckSiteKey?: string | null;
  envRecaptchaSiteKey?: string | null;
  configSiteKey?: string | null;
}

/**
 * Resolves the reCAPTCHA Enterprise site key used by Firebase App Check.
 * Prefers explicit `VITE_FIREBASE_APP_CHECK_SITE_KEY` and falls back to
 * `VITE_RECAPTCHA_SITE_KEY` / `firebase-applet-config.json` `recaptchaSiteKey`.
 */
export function resolveAppCheckSiteKey(sources: AppCheckSiteKeySources): string {
  const appCheckKey =
    typeof sources.envAppCheckSiteKey === 'string' ? sources.envAppCheckSiteKey.trim() : '';
  if (appCheckKey) return appCheckKey;

  return resolveRecaptchaSiteKey({
    envSiteKey: sources.envRecaptchaSiteKey,
    configSiteKey: sources.configSiteKey,
  });
}

/**
 * Normalizes a Firebase Auth error object or code string into a canonical `auth/...` code.
 */
export function extractAuthErrorCode(errorOrCode: unknown): string {
  if (!errorOrCode) return '';
  if (typeof errorOrCode === 'string') {
    const trimmed = errorOrCode.trim();
    const match = trimmed.match(/auth\/[a-z0-9-]+/i);
    return match ? match[0].toLowerCase() : trimmed.toLowerCase();
  }

  if (typeof errorOrCode === 'object') {
    const maybeCode = (errorOrCode as { code?: unknown }).code;
    if (typeof maybeCode === 'string' && maybeCode.trim()) {
      const trimmed = maybeCode.trim();
      const match = trimmed.match(/auth\/[a-z0-9-]+/i);
      return match ? match[0].toLowerCase() : trimmed.toLowerCase();
    }
    const maybeMessage = (errorOrCode as { message?: unknown }).message;
    if (typeof maybeMessage === 'string' && maybeMessage.trim()) {
      const match = maybeMessage.match(/auth\/[a-z0-9-]+/i);
      if (match) return match[0].toLowerCase();
    }
  }

  return '';
}

/**
 * Returns true if the Firebase Auth error was triggered by Fraud Defense / reCAPTCHA
 * verification or rate-limiting, meaning signup/login must NOT bypass Firebase Auth.
 */
export function isFraudDefenseAuthError(errorOrCode: unknown): boolean {
  const code = extractAuthErrorCode(errorOrCode);
  return (FRAUD_DEFENSE_AUTH_ERROR_CODES as readonly string[]).includes(code);
}

/**
 * Maps Identity Platform Fraud Defense & reCAPTCHA Auth errors into clear Arabic messages.
 * Returns null for non-Fraud-Defense errors so standard credential handlers apply.
 */
export function getFraudDefenseAuthErrorMessage(
  errorOrCode: unknown,
  currentHost?: string
): string | null {
  const code = extractAuthErrorCode(errorOrCode);

  switch (code) {
    case 'auth/captcha-check-failed':
    case 'auth/invalid-recaptcha-token':
      return 'تعذر التحقق الأمني (reCAPTCHA Fraud Defense). يرجى تحديث الصفحة والمحاولة مجدداً.';
    case 'auth/missing-recaptcha-token':
    case 'auth/missing-client-type':
      return 'تعذر إرسال رمز الحماية الأمني (reCAPTCHA). تأكد من السماح بسكريبتات Google وعدم حجبها ثم أعد المحاولة.';
    case 'auth/invalid-recaptcha-action':
    case 'auth/invalid-recaptcha-version':
      return 'إعدادات الحماية (reCAPTCHA Enterprise) غير متطابقة مع هذه العملية في Identity Platform.';
    case 'auth/recaptcha-not-enabled':
      return 'ميزة حماية reCAPTCHA غير مفعلة بعد في إعدادات Identity Platform لمشروع Firebase.';
    case 'auth/too-many-requests':
      return 'تم تقييد محاولات الدخول مؤقتاً بواسطة نظام الحماية (Fraud Defense). يرجى الانتظار قليلاً ثم المحاولة مجدداً.';
    case 'auth/firebase-app-check-token-is-invalid': {
      const hostNote = currentHost ? ` (${currentHost})` : '';
      return `تعذر التحقق الأمني من التطبيق (Firebase App Check) على هذا النطاق${hostNote}. تأكد من تحديث الصفحة أو إدراج النطاق في إعدادات reCAPTCHA Enterprise.`;
    }
    case 'auth/unauthorized-domain': {
      const hostNote = currentHost ? ` (${currentHost})` : '';
      return `نطاق الموقع الحالي${hostNote} غير مدرج ضمن النطاقات المصرح بها (Authorized Domains / Allowed Domains) في إعدادات Firebase وreCAPTCHA.`;
    }
    default:
      return null;
  }
}

/**
 * Helper to await Fraud Defense initialization without blocking or throwing on offline/restricted hosts.
 */
export async function awaitFraudDefenseSafely(
  readyPromise: Promise<boolean>,
  timeoutMs: number = 2500
): Promise<boolean> {
  try {
    return await Promise.race([
      readyPromise.catch(() => false),
      new Promise<boolean>((resolve) => setTimeout(() => resolve(false), timeoutMs)),
    ]);
  } catch {
    return false;
  }
}
