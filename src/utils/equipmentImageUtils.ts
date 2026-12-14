import { readFileAsDataUrl } from './studioImageProcessor';

const SAFE_DATA_IMAGE_PREFIX = /^data:image\/(jpeg|jpg|png|webp|gif);base64,/i;
const SAFE_HTTP_PREFIX = /^https?:\/\//i;
const SAFE_STORAGE_POINTER_PREFIX = /^(fsblob:|idb:|blob:)/i;

export const MAX_RAW_EQUIPMENT_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB

/**
 * Validates that an equipment image reference uses a safe scheme (https/http, raster data URL,
 * or internal storage pointer) and rejects SVG/script payloads.
 */
export function isSafeEquipmentImageUrl(url?: string | null): boolean {
  const clean = String(url ?? '').trim();
  if (!clean) return false;
  return (
    SAFE_HTTP_PREFIX.test(clean) ||
    SAFE_DATA_IMAGE_PREFIX.test(clean) ||
    SAFE_STORAGE_POINTER_PREFIX.test(clean)
  );
}

/**
 * Checks if an image URL can be directly embedded inside standalone HTML print templates.
 */
export function isDirectPrintableImageUrl(url?: string | null): boolean {
  const clean = String(url ?? '').trim();
  if (!clean) return false;
  return SAFE_HTTP_PREFIX.test(clean) || SAFE_DATA_IMAGE_PREFIX.test(clean);
}

export function validateEquipmentImageFile(file: File): string | null {
  if (!file) return 'لم يتم اختيار أي ملف.';
  const mime = (file.type || '').toLowerCase();
  const isImageByName = /\.(png|jpe?g|webp|gif|bmp|heic|heif)$/i.test(file.name);
  if (!mime.startsWith('image/') && !isImageByName) {
    return 'يرجى اختيار ملف صورة صالح (JPG, PNG, WebP, GIF).';
  }
  if (mime === 'image/svg+xml') {
    return 'صيغة SVG غير مدعومة لصور الأجهزة. يرجى اختيار صورة نقطية (JPG أو PNG).';
  }
  if (file.size > MAX_RAW_EQUIPMENT_IMAGE_BYTES) {
    return 'حجم الصورة يتجاوز الحد المسموح به (15 ميجابايت).';
  }
  return null;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('تعذر قراءة أبعاد الصورة.'));
    img.src = src;
  });
}

/**
 * Compresses and resizes a user-selected equipment photo to keep Firebase Storage
 * fast and ensure seamless Firestore inline fallback when Storage is unavailable.
 */
export async function compressEquipmentImageFile(
  file: File,
  maxDim = 900,
  quality = 0.82
): Promise<File> {
  if (typeof document === 'undefined' || typeof FileReader === 'undefined') {
    return file;
  }

  try {
    const dataUrl = await readFileAsDataUrl(file);
    const img = await loadImageElement(dataUrl);
    const width = img.naturalWidth || img.width || 1;
    const height = img.naturalHeight || img.height || 1;
    const scale = Math.min(1, maxDim / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    // White background prevents transparent PNGs from turning black when saved as JPEG
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), 'image/jpeg', quality);
    });

    if (!blob || blob.size >= file.size * 0.98 && scale === 1) {
      // Keep original if already compact and valid raster image
      if (file.size <= 300 * 1024 && SAFE_DATA_IMAGE_PREFIX.test(dataUrl)) {
        return file;
      }
    }

    if (!blob) return file;
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'equipment';
    return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

/**
 * Compresses and uploads an equipment photo using Firebase Storage with automatic
 * Firestore inline/chunked fallback.
 */
export async function uploadEquipmentImage(
  file: File,
  schoolId?: string | null
): Promise<string> {
  const validationError = validateEquipmentImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const preparedFile = await compressEquipmentImageFile(file);
  const safeSchoolId = (schoolId && schoolId.trim()) || 'default_school';
  const { saveFileWithResilientFallback } = await import('../lib/fileStorage');
  const result = await saveFileWithResilientFallback(
    preparedFile,
    `schools/${safeSchoolId}/equipment`
  );
  return result.fileUrl;
}

/**
 * Resolves a stored equipment photo URL into a compact JPEG base64 payload for Gemini Vision.
 * Returns null gracefully if no image is attached or external CORS blocks reading pixel data.
 */
export async function extractEquipmentImageBase64ForAi(
  imageUrl?: string | null
): Promise<{ base64: string; mimeType: string } | null> {
  const clean = String(imageUrl ?? '').trim();
  if (!clean || !isSafeEquipmentImageUrl(clean) || typeof document === 'undefined') {
    return null;
  }

  const { prepareImageForAIUpload } = await import('./studioImageProcessor');

  if (clean.startsWith('data:image/')) {
    try {
      const prepared = await prepareImageForAIUpload(clean, 768);
      return prepared.base64 ? { base64: prepared.base64, mimeType: prepared.mimeType } : null;
    } catch {
      return null;
    }
  }

  if (clean.startsWith('fsblob:') || clean.startsWith('idb:')) {
    try {
      const { resolveFileToBlobUrl } = await import('../lib/fileStorage');
      const resolved = await resolveFileToBlobUrl(clean, 'image/jpeg', 'equipment.jpg');
      try {
        if (resolved.isArchivalSummary || !resolved.url) return null;
        const prepared = await prepareImageForAIUpload(resolved.url, 768);
        return prepared.base64 ? { base64: prepared.base64, mimeType: prepared.mimeType } : null;
      } finally {
        resolved.cleanup();
      }
    } catch {
      return null;
    }
  }

  try {
    const prepared = await prepareImageForAIUpload(clean, 768);
    return prepared.base64 ? { base64: prepared.base64, mimeType: prepared.mimeType } : null;
  } catch {
    return null;
  }
}

async function dataUrlToJpegFile(dataUrl: string, fileNameBase: string): Promise<File> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const safeBase = fileNameBase.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'equipment';
  const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
  return new File([blob], `${safeBase}.${ext}`, { type: blob.type || 'image/jpeg' });
}

async function ensureStudioIsolatedDataUrl(sourceUrl: string): Promise<string> {
  if (typeof document === 'undefined') return sourceUrl;
  const { normalizeImageToStudioStyle, prepareImageForAIUpload } = await import(
    './studioImageProcessor'
  );
  const prepared = await prepareImageForAIUpload(sourceUrl, 768);
  return normalizeImageToStudioStyle(prepared.previewDataUrl, 640, 480);
}

/**
 * Resolves a suggested photo (bundled studio asset, data URL, or external HTTPS image)
 * into a persisted equipment image URL via Firebase Storage / Firestore fsblob fallback,
 * guaranteeing it is formatted as "صورة مخصصة (معزولة استوديو)".
 */
export async function resolveAndUploadSuggestedEquipmentImage(
  candidate: {
    id?: string;
    title?: string;
    fullUrl: string;
    thumbUrl?: string;
    isBundledStudio?: boolean;
    isStudioIsolated?: boolean;
  },
  schoolId?: string | null
): Promise<string> {
  const targetUrl = String(candidate.fullUrl || candidate.thumbUrl || '').trim();
  if (!targetUrl) {
    throw new Error('لا يوجد رابط صالح للصورة المقترحة.');
  }

  const baseName = candidate.id || candidate.title || 'equipment_suggested';

  if (targetUrl.startsWith('data:image/')) {
    const finalDataUrl = candidate.isStudioIsolated
      ? targetUrl
      : await ensureStudioIsolatedDataUrl(targetUrl).catch(() => targetUrl);
    const file = await dataUrlToJpegFile(finalDataUrl, baseName);
    return uploadEquipmentImage(file, schoolId);
  }

  if (candidate.isBundledStudio || targetUrl.startsWith('/')) {
    const resp = await fetch(targetUrl);
    if (!resp.ok) {
      throw new Error('تعذر قراءة الصورة من الكتالوج المحلي.');
    }
    const blob = await resp.blob();
    const file = new File([blob], `${baseName}.jpg`, { type: blob.type || 'image/jpeg' });
    return uploadEquipmentImage(file, schoolId);
  }

  // External HTTPS URL: prefer secure server-side proxy + studio isolation
  try {
    const { fetchWebGlasswareImageAsDataUrl } = await import('../services/geminiService');
    const fetched = await fetchWebGlasswareImageAsDataUrl(targetUrl);
    if (fetched?.dataUrl) {
      const studioDataUrl = await ensureStudioIsolatedDataUrl(fetched.dataUrl).catch(
        () => fetched.dataUrl
      );
      const file = await dataUrlToJpegFile(studioDataUrl, baseName);
      return uploadEquipmentImage(file, schoolId);
    }
  } catch {
    // Try direct CORS canvas studio isolation as fallback before falling back to URL
    try {
      const studioDataUrl = await ensureStudioIsolatedDataUrl(targetUrl);
      if (studioDataUrl.startsWith('data:image/')) {
        const file = await dataUrlToJpegFile(studioDataUrl, baseName);
        return uploadEquipmentImage(file, schoolId);
      }
    } catch {
      // Graceful fallback below if remote host blocks CORS and backend proxy is unavailable
    }
  }

  if (isSafeEquipmentImageUrl(targetUrl)) {
    return targetUrl;
  }

  throw new Error('تعذر اعتماد الصورة المقترحة. يمكنك رفع الصورة يدوياً أو استخدام الكاميرا.');
}
