import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGlasswareSummaryTable,
  renderGlasswareStockCardsHtml,
  ResolvedGlasswareCardEntry,
} from './glasswareStockCardRenderer';
import { DEFAULT_PRINT_SETTINGS } from '../types/printSettings';
import { getCurrentFiscalYear } from '../lib/utils';
import type { GlasswareItem } from '../lib/api/glassware';

const SAMPLE_ENTRY: ResolvedGlasswareCardEntry = {
  item: {
    id: 'gls-1',
    nameAr: 'دورق معياري 250 مل',
    designationFr: 'Fiole jaugée 250 ml',
    type: 'دورق',
    unit: 'قطعة',
    quantity: 6,
    status: 'جيدة',
    location: 'خزانة B-1',
    notes: 'تُشطف بالماء المقطر بعد المعايرة.',
  },
  matched: {
    nameAr: 'دورق معياري 250 مل',
    designationFr: 'Fiole jaugée 250 ml',
    type: 'دورق',
    image: '/assets/mock-fiole.jpg',
    material: 'زجاج بورسليكات Pyrex 3.3',
    defaultUnit: 'قطعة',
    defaultLocation: 'خزانة B-1',
    suggestedQuantity: 4,
    precisionClass: 'Class A (±0.15 ml)',
    careAndSafety: 'يُمنع تسخين الدوارق المعيارية باللهب المباشر.',
    thermalResistance: 'مقاومة حرارية حتى 250°C',
    primaryUses: 'تحضير المحاليل القياسية بدقة',
  },
};

const SCHOOL_INFO = {
  schoolName: 'متوسطة العقيد عميروش',
  directorate: 'مديرية التربية لولاية سطيف',
  commune: 'سطيف',
  academicYear: '2026/2027',
  officerRank: 'ملحق رئيس بالمخابر',
  educationLevel: 'CEM',
};

test('renderGlasswareStockCardsHtml respects sides option (front / back / both)', () => {
  const bothHtml = renderGlasswareStockCardsHtml([SAMPLE_ENTRY], SCHOOL_INFO, {
    cardOptions: { sides: 'both' },
  });
  assert.ok(bothHtml.includes('<div class="pcard">'));
  assert.ok(bothHtml.includes('<div class="pcard back">'));
  assert.ok(bothHtml.includes('5.10.2-001'));
  assert.ok(bothHtml.includes('مدير المتوسطة'));

  const frontOnlyHtml = renderGlasswareStockCardsHtml([SAMPLE_ENTRY], SCHOOL_INFO, {
    cardOptions: { sides: 'front' },
  });
  assert.ok(frontOnlyHtml.includes('<div class="pcard">'));
  assert.equal(frontOnlyHtml.includes('<div class="pcard back">'), false);

  const backOnlyHtml = renderGlasswareStockCardsHtml([SAMPLE_ENTRY], SCHOOL_INFO, {
    cardOptions: { sides: 'back' },
  });
  assert.equal(backOnlyHtml.includes('<div class="pcard">'), false);
  assert.ok(backOnlyHtml.includes('<div class="pcard back">'));
});

test('renderGlasswareStockCardsHtml toggles catalog image, logo, QR code, header, stamp, strips, rules, fiscal close, and signers', () => {
  const withImageHtml = renderGlasswareStockCardsHtml([SAMPLE_ENTRY], {
    ...SCHOOL_INFO,
    schoolLogo: 'https://example.edu.dz/glass-logo.png',
  });
  assert.equal(withImageHtml.includes('بطاقة متابعة مخزون الزجاجيات'), false);
  assert.ok(withImageHtml.includes('<div class="ph-logo-wrap">'));
  assert.ok(withImageHtml.includes('https://example.edu.dz/glass-logo.png'));
  assert.ok(withImageHtml.includes('<div class="ph-qr match-stack"'));
  assert.ok(withImageHtml.indexOf('<div class="ph-qr match-stack"') < withImageHtml.indexOf('<div class="ph-l-stack">'));
  assert.ok(withImageHtml.includes('<svg'));
  assert.ok(withImageHtml.includes('<div class="ic-thumb">'));
  assert.ok(withImageHtml.includes('--primary: #2b3d22;'));
  assert.equal(withImageHtml.includes('السنة الدراسية:'), false);
  assert.equal(withImageHtml.includes('ph-l-year'), false);
  assert.ok(withImageHtml.includes(`<tr><td>${getCurrentFiscalYear()}</td>`));
  assert.ok(withImageHtml.includes('grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);'));
  assert.ok(withImageHtml.includes('align-items: center;'));
  assert.ok(withImageHtml.includes('justify-content: center; justify-self: center;'));

  const strippedHtml = renderGlasswareStockCardsHtml([SAMPLE_ENTRY], SCHOOL_INFO, {
    cardOptions: {
      showCatalogImage: false,
      showHeader: false,
      showLogo: false,
      showQrCode: false,
      showStampBox: false,
      showSafetyStrip: false,
      showInitialStockRow: false,
      showSafetyRules: false,
      showFiscalClose: false,
      signersMode: 'officer_only',
      officerTitleOverride: 'المسؤول التقني للمخبر',
    },
  });

  assert.equal(strippedHtml.includes('<div class="ic-thumb">'), false);
  assert.equal(strippedHtml.includes('<div class="ph-container'), false);
  assert.equal(strippedHtml.includes('<div class="ph-logo-wrap">'), false);
  assert.equal(strippedHtml.includes('<div class="ph-qr'), false);
  assert.equal(strippedHtml.includes('<div class="header-stamp">'), false);
  assert.equal(strippedHtml.includes('<div class="ic-safety-strip'), false);
  assert.equal(strippedHtml.includes('رصيد أول المدة'), false);
  assert.equal(strippedHtml.includes('<div class="rules-box'), false);
  assert.equal(strippedHtml.includes('<div class="fiscal-close-box">'), false);
  assert.ok(strippedHtml.includes('المسؤول التقني للمخبر'));
  assert.equal(strippedHtml.includes('مدير المتوسطة'), false);
});

test('renderGlasswareStockCardsHtml supports accentTheme, copies, monochrome, double_official, watermark, and footer', () => {
  const html = renderGlasswareStockCardsHtml([SAMPLE_ENTRY], SCHOOL_INFO, {
    settings: {
      ...DEFAULT_PRINT_SETTINGS,
      layout: {
        ...DEFAULT_PRINT_SETTINGS.layout,
        paperSize: 'a4',
        orientation: 'landscape',
        copies: 2,
        gutterMm: 8,
        fontFamily: 'Amiri',
      },
      appearance: {
        ...DEFAULT_PRINT_SETTINGS.appearance,
        colorMode: 'blackAndWhite',
        borderStyle: 'double_official',
        tableStriped: true,
        watermark: 'certified',
        showPageNumbers: true,
        showPrintDateTime: true,
      },
    },
    cardOptions: {
      accentTheme: 'chemical_blue',
      signersMode: 'director_only',
      directorTitleOverride: 'السيدة المديرة',
    },
  });

  assert.ok(html.includes('5.10.2-001-1'));
  assert.ok(html.includes('5.10.2-001-2'));
  assert.ok(html.includes('width: 297mm;'));
  assert.ok(html.includes('height: 210mm;'));
  assert.ok(html.includes('3.5px double #000000'));
  assert.ok(html.includes('nth-child(even)'));
  assert.ok(html.includes('<div class="pcard-watermark"><span>نسخة مصادق عليها</span></div>'));
  assert.ok(html.includes('بطاقة 1 من 4'));
  assert.ok(html.includes('طُبع بتاريخ:'));
  assert.ok(html.includes('السيدة المديرة'));
  assert.equal(html.includes('ملحق رئيس بالمخابر'), false);
  assert.ok(html.includes('padding-right: 14mm;'));
  assert.ok(html.includes('padding-left: 14mm;'));
  assert.ok(html.includes('padding-left: 14mm !important;'));
  assert.ok(html.includes('margin: -6mm -6mm 1.5mm -14mm;'));
  assert.ok(html.includes('margin: -6mm -6mm 2.5mm -14mm;'));

  const blueColorHtml = renderGlasswareStockCardsHtml([SAMPLE_ENTRY], SCHOOL_INFO, {
    cardOptions: { accentTheme: 'chemical_blue' },
  });
  assert.ok(blueColorHtml.includes('--primary: #0f4c6e;'));

  const slateColorHtml = renderGlasswareStockCardsHtml([SAMPLE_ENTRY], SCHOOL_INFO, {
    cardOptions: { accentTheme: 'slate_dark' },
  });
  assert.ok(slateColorHtml.includes('--primary: #334155;'));
});

test('renderGlasswareStockCardsHtml escapes untrusted HTML/script strings and builds summary table', () => {
  const xssEntry: ResolvedGlasswareCardEntry = {
    ...SAMPLE_ENTRY,
    item: {
      ...SAMPLE_ENTRY.item,
      nameAr: '<script>alert("xss")</script>كأس',
      location: '<img src=x onerror=alert(1)>',
    },
  };
  const html = renderGlasswareStockCardsHtml([xssEntry], SCHOOL_INFO);
  assert.equal(html.includes('<script>alert("xss")</script>'), false);
  assert.equal(html.includes('<img src=x onerror=alert(1)>'), false);
  assert.ok(html.includes('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;كأس'));

  const summary = buildGlasswareSummaryTable([SAMPLE_ENTRY]);
  assert.equal(summary.headers.length, 8);
  assert.equal(summary.rows.length, 1);
  assert.deepEqual(summary.rows[0], [
    1,
    'دورق معياري 250 مل',
    'Fiole jaugée 250 ml',
    'دورق',
    6,
    'قطعة',
    'جيدة',
    'خزانة B-1',
  ]);
});
