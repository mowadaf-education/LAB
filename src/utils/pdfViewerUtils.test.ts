import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildArabicFindQueryVariants,
  clampPdfScale,
  formatPdfScaleLabel,
  getPdfJsAssetUrls,
  hasPdfMagicHeader,
  normalizeArabicPdfSearchText,
  normalizeExternalPdfUrl,
  searchArabicPdfPages,
  validateSafeExternalPdfUrl,
} from './pdfViewerUtils.ts';

describe('pdfViewerUtils', () => {
  it('resolves local self-hosted PDF.js cmaps, standard_fonts, and images URLs', () => {
    const devUrls = getPdfJsAssetUrls('/', 'https://app.example.dz/#/school-legislation');
    assert.equal(devUrls.cMapUrl, 'https://app.example.dz/pdfjs/cmaps/');
    assert.equal(devUrls.standardFontDataUrl, 'https://app.example.dz/pdfjs/standard_fonts/');
    assert.equal(devUrls.imageResourcesPath, 'https://app.example.dz/pdfjs/images/');

    const relUrls = getPdfJsAssetUrls('./', 'https://app.example.dz/sub/index.html#/archive');
    assert.equal(relUrls.cMapUrl, 'https://app.example.dz/sub/pdfjs/cmaps/');
    assert.equal(relUrls.standardFontDataUrl, 'https://app.example.dz/sub/pdfjs/standard_fonts/');
  });

  it('normalizes Google Drive and Dropbox URLs to direct download URLs', () => {
    assert.equal(
      normalizeExternalPdfUrl('https://drive.google.com/file/d/1AbC_xyz123/view?usp=sharing'),
      'https://drive.google.com/uc?export=download&id=1AbC_xyz123'
    );
    assert.equal(
      normalizeExternalPdfUrl('https://www.dropbox.com/s/test/circular.pdf?dl=0'),
      'https://www.dropbox.com/s/test/circular.pdf?dl=1'
    );
    assert.equal(
      normalizeExternalPdfUrl('https://www.joradp.dz/FTP/JO-ARABE/2024/A2024001.pdf'),
      'https://www.joradp.dz/FTP/JO-ARABE/2024/A2024001.pdf'
    );
  });

  it('blocks private/SSRF URLs and accepts valid public HTTPS/HTTP PDF URLs', () => {
    assert.throws(() => validateSafeExternalPdfUrl('http://127.0.0.1/secret.pdf'));
    assert.throws(() => validateSafeExternalPdfUrl('http://169.254.169.254/latest/meta-data'));
    assert.throws(() => validateSafeExternalPdfUrl('ftp://example.com/doc.pdf'));
    assert.throws(() => validateSafeExternalPdfUrl('https://user:pass@example.com/doc.pdf'));

    const safe = validateSafeExternalPdfUrl('https://www.joradp.dz/FTP/JO-ARABE/2024/A2024001.pdf');
    assert.equal(safe.hostname, 'www.joradp.dz');
  });

  it('normalizes Arabic diacritics, tatweel, Alef/Ya variants, and Presentation Forms', () => {
    // Presentation form "التربية" + diacritics + tatweel + Hamza
    const raw = '\uFE8D\uFEDF\uFE98\uFEAE\uFE91\uFEF4\uFE94\u0640\u064E \u0627\u0644\u0625\u0650\u062F\u0627\u0631\u0650\u064A\u0651\u064E\u0629';
    const normalized = normalizeArabicPdfSearchText(raw);
    assert.equal(normalized, 'التربيه الاداريه');
  });

  it('builds deduplicated Arabic find query variants', () => {
    const variants = buildArabicFindQueryVariants('الإدارة المدرسية');
    assert.ok(variants.includes('الإدارة المدرسية'));
    assert.ok(variants.includes('الادارة المدرسية'));
  });

  it('searches Arabic PDF pages including diacritics and visual-order reversed fallback', () => {
    const pages = [
      { pageNumber: 1, text: 'الجُمْهُورِيَّة الجَزَائِرِيَّة الدِّيمُقْرَاطِيَّة الشَّعْبِيَّة' },
      { pageNumber: 2, text: 'محتوى عربي معكوس في بعض الملفات: ةسردملا' },
      { pageNumber: 3, text: 'مختبر الفيزياء والكيمياء' },
    ];

    const hitsNormal = searchArabicPdfPages(pages, 'الجمهورية الجزائرية');
    assert.equal(hitsNormal.length, 1);
    assert.equal(hitsNormal[0].pageNumber, 1);
    assert.equal(hitsNormal[0].matchCount, 1);

    const hitsReversed = searchArabicPdfPages(pages, 'المدرسة');
    assert.equal(hitsReversed.length, 1);
    assert.equal(hitsReversed[0].pageNumber, 2);
    assert.equal(hitsReversed[0].viaVisualReverseFallback, true);
  });

  it('detects PDF magic header bytes and formats scale labels cleanly', () => {
    const validPdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
    const invalidHtml = new Uint8Array([0x3c, 0x21, 0x44, 0x4f, 0x43]);
    assert.equal(hasPdfMagicHeader(validPdf), true);
    assert.equal(hasPdfMagicHeader(invalidHtml), false);

    assert.equal(clampPdfScale(10), 4);
    assert.equal(clampPdfScale(0.05), 0.25);
    assert.equal(formatPdfScaleLabel('page-width'), 'ملائمة العرض');
    assert.equal(formatPdfScaleLabel(1.25), '125%');
  });
});
