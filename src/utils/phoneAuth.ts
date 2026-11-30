import { validatePhoneNumber, toAsciiDigits } from './authIdentifier';
import {
  extractAuthErrorCode,
  getFraudDefenseAuthErrorMessage,
} from './fraudDefense';

export interface PreparedSmsPhoneResult {
  valid: boolean;
  e164: string;
  formattedDisplay: string;
  error?: string;
}

export interface PhoneAuthErrorInfo {
  code: string;
  message: string;
  needsDomainAllowlist: boolean;
  needsProviderEnable: boolean;
  needsAppCheckSetup?: boolean;
}

const E164_STRICT_REGEX = /^\+[1-9]\d{7,14}$/;

/**
 * Formats an E.164 phone number for clear left-to-right display.
 * Algerian numbers (+213555123456) become "+213 555 12 34 56".
 */
export function formatPhoneForDisplay(e164?: string | null): string {
  const clean = toAsciiDigits(String(e164 || '')).trim();
  if (!clean) return '';

  const algerianMobile = clean.match(/^\+213([567]\d{2})(\d{2})(\d{2})(\d{2})$/);
  if (algerianMobile) {
    return `+213 ${algerianMobile[1]} ${algerianMobile[2]} ${algerianMobile[3]} ${algerianMobile[4]}`;
  }

  const algerianLandline = clean.match(/^\+213([234]\d)(\d{2})(\d{2})(\d{2})$/);
  if (algerianLandline) {
    return `+213 ${algerianLandline[1]} ${algerianLandline[2]} ${algerianLandline[3]} ${algerianLandline[4]}`;
  }

  return clean;
}

/**
 * Validates and normalizes an Algerian or international phone input into strict E.164
 * suitable for Firebase `signInWithPhoneNumber`.
 */
export function prepareSmsPhoneE164(rawInput?: string | null): PreparedSmsPhoneResult {
  const trimmed = toAsciiDigits(String(rawInput || '')).trim();
  if (!trimmed) {
    return {
      valid: false,
      e164: '',
      formattedDisplay: '',
      error:
        'يرجى إدخال رقم الهاتف أولاً (مثال: \u20660555123456\u2069 أو \u2066+213555123456\u2069).',
    };
  }

  const phoneValidation = validatePhoneNumber(trimmed);
  if (!phoneValidation.valid) {
    return {
      valid: false,
      e164: phoneValidation.e164,
      formattedDisplay: formatPhoneForDisplay(phoneValidation.e164),
      error:
        phoneValidation.error ||
        'رقم الهاتف غير صالح. يرجى التأكد من كتابة الرقم بشكل صحيح.',
    };
  }

  if (!E164_STRICT_REGEX.test(phoneValidation.e164)) {
    return {
      valid: false,
      e164: '',
      formattedDisplay: '',
      error:
        'صيغة رقم الهاتف غير مكتملة للتحقق عبر SMS. يرجى إدخال الرقم مسبوقاً برمز البلد (مثال: +213555123456).',
    };
  }

  return {
    valid: true,
    e164: phoneValidation.e164,
    formattedDisplay: formatPhoneForDisplay(phoneValidation.e164),
  };
}

/**
 * Normalizes a 6-digit SMS verification OTP code (converts Arabic/Persian digits and strips non-digits).
 */
export function sanitizeOtpCode(rawOtp?: string | null): string {
  return toAsciiDigits(String(rawOtp || ''))
    .replace(/\D/g, '')
    .slice(0, 6);
}

/**
 * Checks whether the sanitized SMS verification code has all 6 digits.
 */
export function isCompleteOtpCode(rawOtp?: string | null): boolean {
  return sanitizeOtpCode(rawOtp).length === 6;
}

/**
 * Maps Firebase Phone Authentication and reCAPTCHA errors into actionable Arabic messages.
 */
export function getPhoneAuthErrorInfo(
  errorOrCode: unknown,
  context?: { currentHost?: string; projectId?: string }
): PhoneAuthErrorInfo {
  const code = extractAuthErrorCode(errorOrCode);

  if (code === 'auth/unauthorized-domain') {
    const hostNote = context?.currentHost ? ` (${context.currentHost})` : '';
    return {
      code,
      message: `النطاق الحالي${hostNote} غير مدرج ضمن النطاقات المصرح بها (Authorized Domains) في Firebase Console.`,
      needsDomainAllowlist: true,
      needsProviderEnable: false,
    };
  }

  if (code === 'auth/operation-not-allowed') {
    return {
      code,
      message:
        'تسجيل الدخول عبر رقم الهاتف (SMS / Phone) غير مفعّل بعد في Firebase Console لهذا المشروع.',
      needsDomainAllowlist: false,
      needsProviderEnable: true,
    };
  }

  const fraudMsg = getFraudDefenseAuthErrorMessage(errorOrCode, context?.currentHost);
  if (fraudMsg) {
    return {
      code,
      message: fraudMsg,
      needsDomainAllowlist: false,
      needsProviderEnable: false,
      needsAppCheckSetup: code === 'auth/firebase-app-check-token-is-invalid',
    };
  }

  switch (code) {
    case 'auth/invalid-phone-number':
      return {
        code,
        message:
          'صيغة رقم الهاتف غير مقبولة لدى مزود الخدمة. يرجى إدخال الرقم بالصيغة الدولية الصحيحة (مثال: +213555123456).',
        needsDomainAllowlist: false,
        needsProviderEnable: false,
      };
    case 'auth/missing-phone-number':
      return {
        code,
        message: 'يرجى إدخال رقم الهاتف لإرسال رمز التحقق عبر SMS.',
        needsDomainAllowlist: false,
        needsProviderEnable: false,
      };
    case 'auth/invalid-verification-code':
      return {
        code,
        message:
          'رمز التحقق المدخل غير صحيح. يرجى التحقق من الأرقام الستة في الرسالة النصية والمحاولة مجدداً.',
        needsDomainAllowlist: false,
        needsProviderEnable: false,
      };
    case 'auth/missing-verification-code':
      return {
        code,
        message: 'يرجى إدخال رمز التحقق المكون من 6 أرقام.',
        needsDomainAllowlist: false,
        needsProviderEnable: false,
      };
    case 'auth/code-expired':
    case 'auth/session-expired':
      return {
        code,
        message:
          'انتهت صلاحية رمز التحقق أو جلسة SMS. يرجى الضغط على "إعادة إرسال الرمز" لطلب رمز جديد.',
        needsDomainAllowlist: false,
        needsProviderEnable: false,
      };
    case 'auth/quota-exceeded':
      return {
        code,
        message:
          'تم استنفاد الحصة المسموحة لرسائل SMS حالياً في مشروع Firebase. يرجى المحاولة لاحقاً أو مراجعة خطة الفوترة في Firebase Console.',
        needsDomainAllowlist: false,
        needsProviderEnable: false,
      };
    case 'auth/network-request-failed':
      return {
        code,
        message: 'تعذر الاتصال بخادم التحقق. يرجى التأكد من اتصالك بالإنترنت ثم إعادة المحاولة.',
        needsDomainAllowlist: false,
        needsProviderEnable: false,
      };
    case 'auth/user-disabled':
      return {
        code,
        message: 'تم تعطيل هذا الحساب من قبل إدارة النظام.',
        needsDomainAllowlist: false,
        needsProviderEnable: false,
      };
    case 'auth/internal-error':
      return {
        code,
        message:
          'حدث خطأ داخلي أثناء التحقق عبر SMS أو reCAPTCHA. يرجى تحديث الصفحة والمحاولة مجدداً (أو فتح التطبيق في تبويب مستقل إذا كنت داخل إطار معاينة وتأكد من السماح بملفات تعريف الارتباط للتحقق الأمني).',
        needsDomainAllowlist: false,
        needsProviderEnable: false,
      };
    default:
      return {
        code: code || 'auth/unknown-phone-error',
        message:
          'تعذر إتمام عملية التحقق عبر SMS. يرجى التحقق من رقم الهاتف والمحاولة مجدداً.',
        needsDomainAllowlist: false,
        needsProviderEnable: false,
      };
  }
}
