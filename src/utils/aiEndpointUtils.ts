export const STATIC_ONLY_HOST_SUFFIXES = [
  '.github.io',
  '.gitlab.io',
  '.bitbucket.io',
];

export class AiServiceError extends Error {
  code?: string;
  keySource?: 'personal' | 'shared' | 'none';
  statusCode?: number;

  constructor(
    message: string,
    options?: {
      code?: string;
      keySource?: 'personal' | 'shared' | 'none';
      statusCode?: number;
    }
  ) {
    super(message);
    this.name = 'AiServiceError';
    this.code = options?.code;
    this.keySource = options?.keySource;
    this.statusCode = options?.statusCode;
  }
}

export function isStaticHostingHostname(hostname?: string | null): boolean {
  if (!hostname || typeof hostname !== 'string') return false;
  const normalized = hostname.trim().toLowerCase();
  return STATIC_ONLY_HOST_SUFFIXES.some((suffix) => normalized.endsWith(suffix));
}

export function shouldAttemptExpressEndpoint(hostname?: string | null): boolean {
  return !isStaticHostingHostname(hostname);
}

export function getConfiguredApiBaseUrl(override?: string | null): string {
  const raw =
    typeof override === 'string'
      ? override
      : (typeof import.meta !== 'undefined' &&
          (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL) ||
        '';
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (parsed.protocol === 'https:' || (parsed.protocol === 'http:' && (host === 'localhost' || host === '127.0.0.1'))) {
      return parsed.origin + parsed.pathname.replace(/\/+$/, '');
    }
  } catch {
    return '';
  }
  return '';
}

export function resolveExpressApiUrl(
  path: string,
  envApiBaseUrl?: string | null,
  runtimeHostname?: string | null
): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const browserWindow = (
    globalThis as { window?: { location?: { hostname?: string } } }
  ).window;
  const detectedHost =
    typeof runtimeHostname === 'string'
      ? runtimeHostname
      : browserWindow?.location?.hostname || '';
  if (detectedHost && !isStaticHostingHostname(detectedHost)) {
    return normalizedPath;
  }
  const base = getConfiguredApiBaseUrl(envApiBaseUrl);
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

export function shouldAttemptConfiguredExpressApi(
  hostname?: string | null,
  envApiBaseUrl?: string | null
): boolean {
  if (getConfiguredApiBaseUrl(envApiBaseUrl)) {
    return true;
  }
  return shouldAttemptExpressEndpoint(hostname);
}

export function shouldDelegateExpressToCloudFunctions(
  status: number,
  errorCode?: string | null,
  isJsonResponse = true
): boolean {
  if (!isJsonResponse) return true;
  if (status === 404 || status === 405) return true;
  if (status === 503 && errorCode === 'VAULT_DELEGATE_TO_FUNCTIONS') return true;
  return false;
}

export function formatGeminiHttpError(
  status: number,
  serverMessage?: string | null,
  isStaticHost = false,
  errorCode?: string | null
): string {
  const cleanMsg = (serverMessage || '').trim();

  if (errorCode === 'USER_KEY_INVALID') {
    return (
      cleanMsg ||
      'مفتاح Gemini الشخصي غير صالح أو منتهي الصلاحية. يرجى تحديثه أو إزالته للعودة إلى الخادم المشترك.'
    );
  }
  if (errorCode === 'KEY_QUOTA_EXCEEDED' || status === 429) {
    return cleanMsg || 'تم تجاوز الحد المسموح من طلبات الذكاء الاصطناعي حالياً. يرجى المحاولة بعد قليل أو ربط مفتاحك الشخصي.';
  }
  if (errorCode === 'SHARED_KEY_MISSING' || errorCode === 'SHARED_KEY_INVALID') {
    return cleanMsg || 'مفتاح الخادم المشترك غير متاح حالياً. يمكنك ربط مفتاح Gemini الشخصي للمتابعة فوراً.';
  }
  if (errorCode === 'VAULT_DECRYPT_FAILED') {
    return (
      cleanMsg ||
      'تعذر فك تشفير المفتاح الشخصي المحفوظ (تغيّر سر التشفير على الخادم). يمكنك إزالته بنقرة واحدة أو إعادة حفظه من هنا.'
    );
  }
  if (errorCode === 'ENCRYPTION_NOT_CONFIGURED') {
    return cleanMsg || 'تعذر التحقق من المفتاح المشفر على الخادم. يرجى مراجعة الإعدادات.';
  }

  if (status === 405 || (isStaticHost && (status === 404 || status === 405))) {
    return (
      'تعذر الاتصال بخادم الذكاء الاصطناعي لأن الموقع مستضاف كصفحة ثابتة (GitHub Pages) ولا يضم خادم API خلفي (HTTP 405). ' +
      'يرجى فتح المنصة عبر رابط الخادم الكامل أو تسجيل الدخول لتفعيل التحليل السحابي، أو استخدام «تعبئة النموذج يدوياً» أدناه.'
    );
  }
  if (status === 401) {
    return 'يرجى تسجيل الدخول بحساب Google أو حسابك المعتمد في المنصة لتفعيل التحليل بالذكاء الاصطناعي والمفاتيح المشفرة.';
  }
  if (status === 403) {
    return cleanMsg || 'تعذر التحليل بالذكاء الاصطناعي (HTTP 403): يرجى التحقق من صلاحيات الحساب أو مفتاح API.';
  }
  return cleanMsg || `تعذر التحليل بالذكاء الاصطناعي (HTTP ${status})`;
}

export function isCorsOriginAllowed(
  origin: string | undefined,
  configuredOrigins: readonly string[] = []
): boolean {
  if (!origin) return false;
  try {
    const parsed = new URL(origin);
    const hostname = parsed.hostname.toLowerCase();
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return true;
    }
    if (hostname === 'mowadaf-education.github.io' || hostname.endsWith('.github.io')) {
      return parsed.protocol === 'https:';
    }
    if (hostname.endsWith('.run.app')) {
      return parsed.protocol === 'https:';
    }
    const normalizedOrigin = parsed.origin.toLowerCase();
    return configuredOrigins.some((allowed) => {
      try {
        return new URL(allowed).origin.toLowerCase() === normalizedOrigin;
      } catch {
        return allowed.trim().replace(/\/+$/, '').toLowerCase() === normalizedOrigin;
      }
    });
  } catch {
    return false;
  }
}
