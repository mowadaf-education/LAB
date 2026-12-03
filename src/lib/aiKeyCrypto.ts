import crypto from 'node:crypto';

export interface EncryptedApiKeyEnvelope {
  encryptedKey: string;
  iv: string;
  authTag: string;
  keyLast4: string;
  keyVersion: number;
}

export interface ApiKeyFormatValidationResult {
  valid: boolean;
  cleaned: string;
  error?: string;
}

export interface ClassifiedGeminiError {
  code: 'USER_KEY_INVALID' | 'SHARED_KEY_INVALID' | 'KEY_QUOTA_EXCEEDED' | 'AI_SERVICE_BUSY' | 'AI_REQUEST_FAILED';
  statusCode: number;
  messageAr: string;
}

const VAULT_KEY_DOMAIN = 'education-dz-lab:ai-vault:v1:';
const CURRENT_KEY_VERSION = 1;

export function validateGeminiApiKeyFormat(rawKey: string): ApiKeyFormatValidationResult {
  const cleaned = typeof rawKey === 'string' ? rawKey.trim() : '';
  if (!cleaned) {
    return {
      valid: false,
      cleaned: '',
      error: 'يرجى إدخال مفتاح Gemini API أولاً.',
    };
  }
  if (/\s/.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      error: 'صيغة مفتاح Gemini غير صالحة: يجب ألا يحتوي المفتاح على مسافات أو أسطر جديدة.',
    };
  }
  if (!/^AIza[A-Za-z0-9_\-]{20,196}$/.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      error: 'صيغة مفتاح Gemini غير صالحة (يجب أن يبدأ المفتاح بـ AIza ويتكون من أحرف وأرقام صالحة).',
    };
  }
  return { valid: true, cleaned };
}

export function maskApiKeyLast4(rawKey: string): string {
  const cleaned = typeof rawKey === 'string' ? rawKey.trim() : '';
  if (!cleaned) return '';
  return cleaned.slice(-4);
}

export function deriveAes256Key(secret: string): Buffer {
  const normalized = typeof secret === 'string' ? secret.trim() : '';
  if (normalized.length < 16) {
    throw new Error('AI_KEY_ENCRYPTION_SECRET is missing or shorter than 16 characters.');
  }
  return crypto.createHash('sha256').update(`${VAULT_KEY_DOMAIN}${normalized}`, 'utf8').digest();
}

export function encryptApiKey(plainKey: string, secret: string): EncryptedApiKeyEnvelope {
  const validation = validateGeminiApiKeyFormat(plainKey);
  if (!validation.valid) {
    throw new Error(validation.error || 'Invalid Gemini API key format.');
  }

  const key = deriveAes256Key(secret);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(validation.cleaned, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    encryptedKey: encrypted.toString('base64'),
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
    keyLast4: maskApiKeyLast4(validation.cleaned),
    keyVersion: CURRENT_KEY_VERSION,
  };
}

export function decryptApiKey(envelope: EncryptedApiKeyEnvelope, secret: string): string {
  if (!envelope || typeof envelope !== 'object') {
    throw new Error('Invalid encrypted API key record.');
  }
  if (envelope.keyVersion !== CURRENT_KEY_VERSION) {
    throw new Error(`Unsupported encryption keyVersion: ${String(envelope.keyVersion)}`);
  }

  const key = deriveAes256Key(secret);
  const iv = Buffer.from(envelope.iv, 'base64');
  const authTag = Buffer.from(envelope.authTag, 'base64');
  const ciphertext = Buffer.from(envelope.encryptedKey, 'base64');

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8').trim();
  if (!decrypted) {
    throw new Error('Decrypted API key payload was empty.');
  }
  return decrypted;
}

export function classifyGeminiApiError(
  err: unknown,
  keySource: 'personal' | 'shared' = 'personal'
): ClassifiedGeminiError {
  const anyErr = err as { status?: number | string; code?: number | string; message?: string } | null;
  const rawStatus = Number(anyErr?.status || anyErr?.code || 0);
  const msg = (anyErr?.message || String(err || '')).toLowerCase();

  const isInvalidKey =
    msg.includes('api_key_invalid') ||
    msg.includes('api key not valid') ||
    msg.includes('api key expired') ||
    msg.includes('invalid api key') ||
    msg.includes('permission_denied') ||
    msg.includes('unauthenticated') ||
    rawStatus === 401 ||
    rawStatus === 403;

  if (isInvalidKey) {
    if (keySource === 'personal') {
      return {
        code: 'USER_KEY_INVALID',
        statusCode: 400,
        messageAr:
          'مفتاح Gemini الشخصي غير صالح أو منتهي الصلاحية أو مقيد الصلاحيات. يرجى تحديث المفتاح أو إزالته للعودة إلى الخادم المشترك.',
      };
    }
    return {
      code: 'SHARED_KEY_INVALID',
      statusCode: 500,
      messageAr:
        'مفتاح Gemini المشترك على الخادم غير صالح أو غير مهيأ. يمكنك ربط مفتاحك الشخصي من الإعدادات أو داخل هذه النافذة للمتابعة فوراً.',
    };
  }

  const isQuota =
    rawStatus === 429 ||
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('rate limit');

  if (isQuota) {
    return {
      code: 'KEY_QUOTA_EXCEEDED',
      statusCode: 429,
      messageAr:
        keySource === 'personal'
          ? 'تم استنفاد حصة الاستخدام (Quota) لمفتاح Gemini الشخصي حالياً. يرجى المحاولة بعد قليل أو مراجعة حصتك في Google AI Studio.'
          : 'بلغ الخادم المشترك الحد الأقصى من الطلبات مؤقتاً (429). يمكنك ربط مفتاح Gemini الشخصي الخاص بك للمتابعة فوراً دون انتظار.',
    };
  }

  const isBusy =
    rawStatus === 503 ||
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('high demand');

  if (isBusy) {
    return {
      code: 'AI_SERVICE_BUSY',
      statusCode: 503,
      messageAr: 'خدمة الذكاء الاصطناعي تشهد ضغطاً مؤقتاً (503). يرجى المحاولة بعد لحظات.',
    };
  }

  return {
    code: 'AI_REQUEST_FAILED',
    statusCode: 500,
    messageAr: 'تعذر إتمام طلب الذكاء الاصطناعي حالياً. يرجى المحاولة مجدداً.',
  };
}
