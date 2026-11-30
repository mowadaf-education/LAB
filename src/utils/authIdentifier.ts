export type LoginIdentifierKind = 'email' | 'phone' | 'username';

export interface ParsedLoginIdentifier {
  kind: LoginIdentifierKind;
  valid: boolean;
  raw: string;
  normalized: string;
  aliasId: string | null;
  error?: string;
}

export interface UsernameValidationResult {
  valid: boolean;
  normalized: string;
  aliasId: string | null;
  error?: string;
}

export interface PhoneValidationResult {
  valid: boolean;
  digits: string;
  e164: string;
  aliasId: string | null;
  error?: string;
}

const ARABIC_INDIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const EXTENDED_ARABIC_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const BIDI_CONTROL_REGEX = /[\u200e\u200f\u202a-\u202e\u061c]/g;

/**
 * Converts Arabic-Indic / Persian digits to standard ASCII 0-9 digits
 * and strips bidirectional control characters.
 */
export function toAsciiDigits(input: string): string {
  return String(input || '')
    .replace(BIDI_CONTROL_REGEX, '')
    .replace(/[٠-٩]/g, (ch) => String(ARABIC_INDIC_DIGITS.indexOf(ch)))
    .replace(/[۰-۹]/g, (ch) => String(EXTENDED_ARABIC_DIGITS.indexOf(ch)));
}

/**
 * Normalizes a username by trimming whitespace and converting to lowercase.
 */
export function normalizeUsername(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw.replace(BIDI_CONTROL_REGEX, '').trim().toLowerCase();
}

export function validateUsername(raw?: string | null): UsernameValidationResult {
  const normalized = normalizeUsername(raw);
  if (!normalized) {
    return { valid: true, normalized: '', aliasId: null };
  }
  if (normalized.includes('@')) {
    return {
      valid: false,
      normalized,
      aliasId: null,
      error: 'اسم المستخدم لا يمكن أن يحتوي على الرمز (@).',
    };
  }
  if (/\s/.test(normalized)) {
    return {
      valid: false,
      normalized,
      aliasId: null,
      error: 'اسم المستخدم يجب ألا يحتوي على مسافات.',
    };
  }
  if (!/^[a-z0-9._-]{3,32}$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      aliasId: null,
      error: 'اسم المستخدم يجب أن يتكون من 3 إلى 32 حرفاً (حروف إنجليزية، أرقام، أو . _ -).',
    };
  }
  return {
    valid: true,
    normalized,
    aliasId: `u_${normalized}`,
  };
}

/**
 * Normalizes phone numbers into canonical digits without leading '+'.
 * Algerian local formats (0555..., 0661..., 0770..., 021..., 555..., +213 0555..., 00213...)
 * all converge to `213...` (e.g., `213555123456`).
 */
export function normalizePhoneNumber(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const ascii = toAsciiDigits(raw).trim();
  if (!ascii) return '';

  const hadPlus = ascii.startsWith('+');
  let digits = ascii.replace(/\D/g, '');
  if (!digits) return '';

  if (!hadPlus && digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  // Handle common typo +213 0555... -> 213555...
  if (digits.startsWith('2130') && (digits.length === 12 || digits.length === 13)) {
    digits = `213${digits.slice(4)}`;
  }

  // Handle already international 213... format
  if (digits.startsWith('213') && (digits.length === 11 || digits.length === 12)) {
    return digits;
  }

  // Algerian national numbers: 0 + 9 mobile digits (10 total) or 0 + 8 landline digits (9 total)
  if (!hadPlus && /^0[2-7]\d{7,8}$/.test(digits)) {
    return `213${digits.slice(1)}`;
  }

  // Algerian 9-digit mobile without leading 0 (e.g. 555123456)
  if (!hadPlus && /^[567]\d{8}$/.test(digits)) {
    return `213${digits}`;
  }

  return digits;
}

export function formatNormalizedPhoneE164(raw?: string | null): string {
  const digits = normalizePhoneNumber(raw);
  return digits ? `+${digits}` : '';
}

export function validatePhoneNumber(raw?: string | null): PhoneValidationResult {
  const cleaned = toAsciiDigits(String(raw || '')).trim();
  if (!cleaned) {
    return { valid: true, digits: '', e164: '', aliasId: null };
  }

  if (/[a-zA-Z\u0621-\u064A]/.test(cleaned)) {
    return {
      valid: false,
      digits: '',
      e164: '',
      aliasId: null,
      error: 'رقم الهاتف يجب أن يحتوي على أرقام فقط.',
    };
  }

  const digits = normalizePhoneNumber(cleaned);
  if (digits.startsWith('213')) {
    const subscriber = digits.slice(3);
    const isValidMobile = /^[567]\d{8}$/.test(subscriber);
    const isValidLandline = /^[234]\d{7}$/.test(subscriber);
    if (!isValidMobile && !isValidLandline) {
      return {
        valid: false,
        digits,
        e164: `+${digits}`,
        aliasId: null,
        error: 'رقم الهاتف الجزائري غير مكتمل أو غير صالح. مثال: 0555123456 أو +213 555 12 34 56',
      };
    }
    return {
      valid: true,
      digits,
      e164: `+${digits}`,
      aliasId: `p_${digits}`,
    };
  }

  if (digits.length < 8 || digits.length > 15) {
    return {
      valid: false,
      digits,
      e164: digits ? `+${digits}` : '',
      aliasId: null,
      error: 'رقم الهاتف غير صالح. يرجى إدخال رقم صحيح بين 8 و 15 رقماً.',
    };
  }

  return {
    valid: true,
    digits,
    e164: `+${digits}`,
    aliasId: `p_${digits}`,
  };
}

export function buildUsernameAliasId(username?: string | null): string {
  const res = validateUsername(username);
  return res.valid && res.aliasId ? res.aliasId : '';
}

export function buildPhoneAliasId(phone?: string | null): string {
  const res = validatePhoneNumber(phone);
  return res.valid && res.aliasId ? res.aliasId : '';
}

export function isProbablyPhoneInput(rawInput: string): boolean {
  const ascii = toAsciiDigits(rawInput).trim();
  if (!ascii || ascii.includes('@')) return false;
  if (/[a-zA-Z\u0621-\u064A]/.test(ascii)) return false;
  const digitCount = ascii.replace(/\D/g, '').length;
  return ascii.startsWith('+') || (digitCount >= 4 && /^[\d+\s().-]+$/.test(ascii));
}

/**
 * Classifies and validates the login identifier field (Email, Phone Number, or Username).
 */
export function parseLoginIdentifier(rawInput?: string | null): ParsedLoginIdentifier {
  const raw = toAsciiDigits(String(rawInput || '')).trim();
  if (!raw) {
    return {
      kind: 'email',
      valid: false,
      raw: '',
      normalized: '',
      aliasId: null,
      error: 'يرجى إدخال البريد الإلكتروني أو اسم المستخدم أو رقم الهاتف.',
    };
  }

  if (raw.includes('@')) {
    const emailNormalized = raw.toLowerCase();
    const isEmailValid = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(emailNormalized);
    if (!isEmailValid) {
      return {
        kind: 'email',
        valid: false,
        raw,
        normalized: emailNormalized,
        aliasId: null,
        error: 'صيغة البريد الإلكتروني غير صالحة.',
      };
    }
    return {
      kind: 'email',
      valid: true,
      raw,
      normalized: emailNormalized,
      aliasId: null,
    };
  }

  if (isProbablyPhoneInput(raw)) {
    const phoneResult = validatePhoneNumber(raw);
    return {
      kind: 'phone',
      valid: phoneResult.valid,
      raw,
      normalized: phoneResult.e164,
      aliasId: phoneResult.aliasId,
      error: phoneResult.error,
    };
  }

  const usernameResult = validateUsername(raw);
  return {
    kind: 'username',
    valid: usernameResult.valid && Boolean(usernameResult.normalized),
    raw,
    normalized: usernameResult.normalized,
    aliasId: usernameResult.aliasId,
    error: usernameResult.error,
  };
}
