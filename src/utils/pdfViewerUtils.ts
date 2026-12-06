import { isBlockedIpOrHost } from './webImageSearchUtils';

export interface PdfJsAssetUrls {
  cMapUrl: string;
  standardFontDataUrl: string;
  imageResourcesPath: string;
}

export interface ArabicSearchPageMatch {
  pageNumber: number;
  matchCount: number;
  snippet: string;
  viaVisualReverseFallback?: boolean;
}

export interface PdfZoomPreset {
  value: string;
  label: string;
}

export const PDF_ZOOM_PRESETS: PdfZoomPreset[] = [
  { value: 'auto', label: 'تلقائي' },
  { value: 'page-width', label: 'ملائمة العرض' },
  { value: 'page-fit', label: 'ملائمة الصفحة' },
  { value: 'page-actual', label: 'الحجم الفعلي (100%)' },
  { value: '0.5', label: '50%' },
  { value: '0.75', label: '75%' },
  { value: '1', label: '100%' },
  { value: '1.25', label: '125%' },
  { value: '1.5', label: '150%' },
  { value: '2', label: '200%' },
  { value: '3', label: '300%' },
];

/**
 * Resolves self-hosted Mozilla PDF.js asset directories (cmaps, standard_fonts, images)
 * relative to Vite BASE_URL so Arabic CMaps and system fonts work offline without external CDNs.
 */
export function getPdfJsAssetUrls(
  baseUrl = '/',
  currentHref = 'http://localhost/'
): PdfJsAssetUrls {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const resolvedBase = new URL(normalizedBase, currentHref);
  return {
    cMapUrl: new URL('pdfjs/cmaps/', resolvedBase).href,
    standardFontDataUrl: new URL('pdfjs/standard_fonts/', resolvedBase).href,
    imageResourcesPath: new URL('pdfjs/images/', resolvedBase).href,
  };
}

/**
 * Normalizes known cloud-share viewer URLs (e.g. Google Drive, Dropbox) into direct downloadable PDF links.
 */
export function normalizeExternalPdfUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';

  try {
    const parsed = new URL(trimmed);

    // Google Drive: https://drive.google.com/file/d/<ID>/view?... -> direct download URL
    if (parsed.hostname === 'drive.google.com') {
      const fileMatch = /\/file\/d\/([a-zA-Z0-9_-]+)/.exec(parsed.pathname);
      if (fileMatch?.[1]) {
        return `https://drive.google.com/uc?export=download&id=${fileMatch[1]}`;
      }
      const idParam = parsed.searchParams.get('id');
      if (idParam && (parsed.pathname === '/open' || parsed.pathname === '/uc')) {
        return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(idParam)}`;
      }
    }

    // Dropbox: ?dl=0 -> ?dl=1
    if (parsed.hostname.endsWith('dropbox.com')) {
      parsed.searchParams.set('dl', '1');
      return parsed.toString();
    }

    return parsed.toString();
  } catch {
    return trimmed;
  }
}

/**
 * Validates that an external PDF URL is safe for server-side proxy fetching (no SSRF / private IPs).
 */
export function validateSafeExternalPdfUrl(rawUrl: string): URL {
  const normalized = normalizeExternalPdfUrl(rawUrl);
  if (!normalized || normalized.length > 2048) {
    throw new Error('رابط ملف PDF غير صالح أو طويل جداً.');
  }

  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    throw new Error('صيغة رابط ملف PDF غير صالحة.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('يُسمح فقط بروابط الملفات عبر HTTPS أو HTTP.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('الرابط يحتوي على بيانات اعتماد غير مسموح بها.');
  }

  if (isBlockedIpOrHost(parsed.hostname)) {
    throw new Error('لا يمكن تحميل ملفات من عناوين محلية أو خاصة لأسباب أمنية.');
  }

  return parsed;
}

const ARABIC_DIACRITICS_REGEX = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const BIDI_INVISIBLE_REGEX = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

/**
 * Normalizes Arabic text extracted from PDFs (handles Unicode Presentation Forms FB50-FEFF,
 * ligatures, tashkeel, tatweel, Alef variants, Ya/Alef Maqsura, and Teh Marbuta).
 */
export function normalizeArabicPdfSearchText(
  text: string,
  options: { normalizeAlefAndTa?: boolean; caseSensitive?: boolean } = {}
): string {
  const { normalizeAlefAndTa = true, caseSensitive = false } = options;
  if (!text) return '';

  // NFKC folds Arabic Presentation Forms-A/B (e.g. ﻻ -> لا, ﺑ -> ب) and compatibility glyphs
  let out = text
    .normalize('NFKC')
    .replace(BIDI_INVISIBLE_REGEX, '')
    .replace(ARABIC_DIACRITICS_REGEX, '')
    .replace(/\u0640/g, ''); // Tatweel / Kashida

  if (normalizeAlefAndTa) {
    out = out
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي');
  }

  out = out.replace(/\s+/g, ' ').trim();
  return caseSensitive ? out : out.toLowerCase();
}

/**
 * Generates clean search query variants for Mozilla PDFFindController so Arabic queries
 * without diacritics or with standard Alef forms still find matches cleanly.
 */
export function buildArabicFindQueryVariants(rawQuery: string): string[] {
  const trimmed = (rawQuery || '').trim();
  if (!trimmed) return [];

  const withoutDiacritics = trimmed
    .normalize('NFKC')
    .replace(BIDI_INVISIBLE_REGEX, '')
    .replace(ARABIC_DIACRITICS_REGEX, '')
    .replace(/\u0640/g, '')
    .trim();

  const plainAlef = withoutDiacritics
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي');

  return Array.from(new Set([trimmed, withoutDiacritics, plainAlef].filter(Boolean)));
}

/**
 * Searches extracted page texts using deep Arabic normalization plus a reversed visual-order
 * fallback (for legacy PDFs encoding Arabic strings visually LTR).
 */
export function searchArabicPdfPages(
  pages: Array<{ pageNumber: number; text: string }>,
  rawQuery: string,
  options: { caseSensitive?: boolean } = {}
): ArabicSearchPageMatch[] {
  const normalizedQuery = normalizeArabicPdfSearchText(rawQuery, {
    normalizeAlefAndTa: true,
    caseSensitive: options.caseSensitive,
  });

  if (!normalizedQuery) return [];

  const reversedQuery = Array.from(normalizedQuery).reverse().join('');
  const results: ArabicSearchPageMatch[] = [];

  for (const page of pages) {
    const rawPageText = (page.text || '').normalize('NFKC').replace(BIDI_INVISIBLE_REGEX, '');
    const normalizedPage = normalizeArabicPdfSearchText(rawPageText, {
      normalizeAlefAndTa: true,
      caseSensitive: options.caseSensitive,
    });

    if (!normalizedPage) continue;

    let count = 0;
    let firstIdx = normalizedPage.indexOf(normalizedQuery);
    let viaVisualReverseFallback = false;

    if (firstIdx !== -1) {
      let pos = firstIdx;
      while (pos !== -1) {
        count++;
        pos = normalizedPage.indexOf(normalizedQuery, pos + normalizedQuery.length);
      }
    } else if (reversedQuery.length >= 2 && /[\u0600-\u06FF]/.test(normalizedQuery)) {
      const revIdx = normalizedPage.indexOf(reversedQuery);
      if (revIdx !== -1) {
        viaVisualReverseFallback = true;
        firstIdx = revIdx;
        let pos = revIdx;
        while (pos !== -1) {
          count++;
          pos = normalizedPage.indexOf(reversedQuery, pos + reversedQuery.length);
        }
      }
    }

    if (count > 0) {
      const snippetStart = Math.max(0, firstIdx - 38);
      const snippetEnd = Math.min(normalizedPage.length, firstIdx + normalizedQuery.length + 52);
      let snippet = normalizedPage.slice(snippetStart, snippetEnd);
      if (viaVisualReverseFallback) {
        snippet = Array.from(snippet).reverse().join('');
      }
      if (snippetStart > 0) snippet = `…${snippet}`;
      if (snippetEnd < normalizedPage.length) snippet = `${snippet}…`;

      results.push({
        pageNumber: page.pageNumber,
        matchCount: count,
        snippet,
        viaVisualReverseFallback,
      });
    }
  }

  return results;
}

export function clampPdfScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1;
  return Math.min(4.0, Math.max(0.25, Number(scale.toFixed(2))));
}

export function formatPdfScaleLabel(scaleValue: string | number | undefined): string {
  if (typeof scaleValue === 'number' && Number.isFinite(scaleValue)) {
    return `${Math.round(scaleValue * 100)}%`;
  }
  const str = String(scaleValue || 'auto');
  const preset = PDF_ZOOM_PRESETS.find((p) => p.value === str);
  if (preset) return preset.label;
  const parsed = Number.parseFloat(str);
  if (Number.isFinite(parsed) && parsed > 0) {
    return `${Math.round(parsed * 100)}%`;
  }
  return 'تلقائي';
}

/**
 * Checks raw bytes for `%PDF-` signature within the first 1024 bytes.
 */
export function hasPdfMagicHeader(bytes: Uint8Array): boolean {
  if (!bytes || bytes.length < 5) return false;
  const limit = Math.min(bytes.length - 4, 1024);
  for (let i = 0; i <= limit; i++) {
    if (
      bytes[i] === 0x25 && // %
      bytes[i + 1] === 0x50 && // P
      bytes[i + 2] === 0x44 && // D
      bytes[i + 3] === 0x46 && // F
      bytes[i + 4] === 0x2d // -
    ) {
      return true;
    }
  }
  return false;
}
