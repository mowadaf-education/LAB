export const STATIC_ONLY_HOST_SUFFIXES = [
  '.github.io',
  '.gitlab.io',
  '.bitbucket.io',
];

export function normalizeApiBaseUrl(rawBase?: string | null): string {
  if (!rawBase || typeof rawBase !== 'string') return '';
  return rawBase.trim().replace(/\/+$/, '');
}

export function isStaticHostingHostname(hostname?: string | null): boolean {
  if (!hostname || typeof hostname !== 'string') return false;
  const normalized = hostname.trim().toLowerCase();
  return STATIC_ONLY_HOST_SUFFIXES.some((suffix) => normalized.endsWith(suffix));
}

export function shouldAttemptExpressEndpoint(
  configuredApiBase?: string | null,
  hostname?: string | null
): boolean {
  const cleanBase = normalizeApiBaseUrl(configuredApiBase);
  if (cleanBase) return true;
  return !isStaticHostingHostname(hostname);
}

export function buildApiEndpointUrl(
  endpointPath: string,
  configuredApiBase?: string | null
): string {
  const cleanBase = normalizeApiBaseUrl(configuredApiBase);
  const normalizedPath = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
  return `${cleanBase}${normalizedPath}`;
}

export function formatGeminiHttpError(
  status: number,
  serverMessage?: string | null,
  isStaticHost = false
): string {
  const cleanMsg = (serverMessage || '').trim();
  if (status === 405 || (isStaticHost && (status === 404 || status === 405))) {
    return (
      'تعذر الاتصال بخادم الذكاء الاصطناعي لأن الموقع مستضاف كصفحة ثابتة (GitHub Pages) ولا يضم خادم API خلفي (HTTP 405). ' +
      'يرجى فتح المنصة عبر رابط الخادم الكامل أو ضبط متغير VITE_API_BASE_URL في إعدادات النشر، أو استخدام «تعبئة النموذج يدوياً» أدناه.'
    );
  }
  if (status === 401) {
    return 'يرجى تسجيل الدخول بحساب Firebase الرسمي لتفعيل التحليل بالذكاء الاصطناعي (أو استخدم التعبئة اليدوية أدناه).';
  }
  if (status === 403) {
    return cleanMsg || 'تعذر التحليل بالذكاء الاصطناعي (HTTP 403): يرجى التحقق من صلاحيات الحساب.';
  }
  if (status === 429) {
    return cleanMsg || 'تم تجاوز الحد المسموح من طلبات الذكاء الاصطناعي حالياً. يرجى المحاولة بعد قليل.';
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
