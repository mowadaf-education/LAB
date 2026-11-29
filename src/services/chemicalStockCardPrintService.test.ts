import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildChemicalStockCardsHtml,
  computeStockCardRowCounts,
  resolveStockCardDimensionsMm,
} from './chemicalStockCardPrintService';
import { DEFAULT_PRINT_SETTINGS } from '../types/printSettings';
import { getCurrentFiscalYear } from '../lib/utils';
import type { Chemical } from '../types/chemicals';

const SAMPLE_CHEMICAL: Chemical = {
  id: 'chem-1',
  nameAr: 'حمض الكبريتيك',
  nameEn: 'Sulfuric Acid',
  formula: 'H2SO4',
  casNumber: '7664-93-9',
  storageTemp: '15-25°C',
  unit: 'L',
  quantity: 2.5,
  state: 'liquid',
  hazardClass: 'danger',
  ghs: ['GHS05', 'GHS07'],
  shelf: 'A-2',
  expiryDate: '2028-06-01',
  notes: 'يُحفظ بعيداً عن القلويات.',
};

const SCHOOL_INFO = {
  schoolName: 'ثانوية الأمير عبد القادر',
  directorate: 'مديرية التربية لولاية الجزائر وسط',
  commune: 'الجزائر الوسطى',
  academicYear: '2026/2027',
  officerRank: 'ملحق رئيس بالمخابر',
  educationLevel: 'Lycée',
};

test('resolveStockCardDimensionsMm returns exact dimensions for portrait and landscape', () => {
  assert.deepEqual(resolveStockCardDimensionsMm('a5', 'portrait'), { widthMm: 148, heightMm: 210 });
  assert.deepEqual(resolveStockCardDimensionsMm('a5', 'landscape'), { widthMm: 210, heightMm: 148 });
  assert.deepEqual(resolveStockCardDimensionsMm('a4', 'portrait'), { widthMm: 210, heightMm: 297 });
  assert.deepEqual(resolveStockCardDimensionsMm('a4', 'landscape'), { widthMm: 297, heightMm: 210 });
});

test('computeStockCardRowCounts adapts cleanly to orientation and hidden sections', () => {
  const baseline = computeStockCardRowCounts({
    paperSize: 'a5',
    orientation: 'portrait',
    ghsCount: 2,
    showHeader: true,
    showSafetyStrip: true,
    showGhs: true,
    showSafetyRules: true,
    showFiscalClose: true,
    showSignatures: true,
    margins: 'standard',
  });
  const landscape = computeStockCardRowCounts({
    paperSize: 'a5',
    orientation: 'landscape',
    ghsCount: 2,
    showHeader: true,
    showSafetyStrip: true,
    showGhs: true,
    showSafetyRules: true,
    showFiscalClose: true,
    showSignatures: true,
    margins: 'standard',
  });
  const strippedBack = computeStockCardRowCounts({
    paperSize: 'a5',
    orientation: 'portrait',
    ghsCount: 2,
    showHeader: false,
    showSafetyStrip: false,
    showGhs: false,
    showSafetyRules: false,
    showFiscalClose: false,
    showSignatures: false,
    margins: 'standard',
  });

  assert.equal(baseline.frontBlankRows, 17);
  assert.equal(baseline.backBlankRows, 16);
  assert.ok(landscape.frontBlankRows < baseline.frontBlankRows);
  assert.ok(landscape.backBlankRows < baseline.backBlankRows);
  assert.ok(strippedBack.frontBlankRows > baseline.frontBlankRows);
  assert.ok(strippedBack.backBlankRows > baseline.backBlankRows);
});

test('buildChemicalStockCardsHtml uses uniform tbody tr/td heights across front and back pages', () => {
  const html = buildChemicalStockCardsHtml([SAMPLE_CHEMICAL], SCHOOL_INFO);
  assert.ok(html.includes('.ic-tbl tbody tr { height: 5.9mm; }'));
  assert.ok(html.includes('.ic-tbl tbody td { height: 5.9mm;'));
  assert.equal(html.includes('.ic-tbl {\n            width: 100%;\n            height: 100%;'), false);
});

test('buildChemicalStockCardsHtml respects sides option (front / back / both)', () => {
  const bothHtml = buildChemicalStockCardsHtml([SAMPLE_CHEMICAL], SCHOOL_INFO, {
    cardOptions: { sides: 'both' },
  });
  assert.ok(bothHtml.includes('<div class="pcard">'));
  assert.ok(bothHtml.includes('<div class="pcard back">'));

  const frontOnlyHtml = buildChemicalStockCardsHtml([SAMPLE_CHEMICAL], SCHOOL_INFO, {
    cardOptions: { sides: 'front' },
  });
  assert.ok(frontOnlyHtml.includes('<div class="pcard">'));
  assert.equal(frontOnlyHtml.includes('<div class="pcard back">'), false);

  const backOnlyHtml = buildChemicalStockCardsHtml([SAMPLE_CHEMICAL], SCHOOL_INFO, {
    cardOptions: { sides: 'back' },
  });
  assert.equal(backOnlyHtml.includes('<div class="pcard">'), false);
  assert.ok(backOnlyHtml.includes('<div class="pcard back">'));
});

test('buildChemicalStockCardsHtml toggles card sections, institution logo, and QR code accurately', () => {
  const defaultHtml = buildChemicalStockCardsHtml([SAMPLE_CHEMICAL], {
    ...SCHOOL_INFO,
    schoolLogo: 'https://example.edu.dz/logo.png',
  });
  assert.equal(defaultHtml.includes('بطاقة متابعة مخزون المواد الكيميائية'), false);
  assert.ok(defaultHtml.includes('<div class="ph-logo-wrap">'));
  assert.ok(defaultHtml.includes('https://example.edu.dz/logo.png'));
  assert.ok(defaultHtml.includes('<div class="ph-qr match-stack"'));
  assert.ok(defaultHtml.indexOf('<div class="ph-qr match-stack"') < defaultHtml.indexOf('<div class="ph-l-stack">'));
  assert.ok(defaultHtml.includes('<svg'));
  assert.equal(defaultHtml.includes('السنة الدراسية:'), false);
  assert.equal(defaultHtml.includes('ph-l-year'), false);
  assert.ok(defaultHtml.includes(`<tr><td>${getCurrentFiscalYear()}</td>`));
  assert.ok(defaultHtml.includes('grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);'));
  assert.ok(defaultHtml.includes('align-items: center;'));
  assert.ok(defaultHtml.includes('justify-content: center; justify-self: center;'));

  const html = buildChemicalStockCardsHtml([SAMPLE_CHEMICAL], SCHOOL_INFO, {
    cardOptions: {
      showHeader: false,
      showLogo: false,
      showQrCode: false,
      showStampBox: false,
      showGhs: false,
      showSafetyStrip: false,
      showSafetyRules: false,
      showFiscalClose: false,
      showInitialStockRow: false,
      signersMode: 'officer_only',
      officerTitleOverride: 'ملحق المخبر المكلف',
    },
  });

  assert.equal(html.includes('<div class="ph-container'), false);
  assert.equal(html.includes('<div class="ph-logo-wrap">'), false);
  assert.equal(html.includes('<div class="ph-qr'), false);
  assert.equal(html.includes('<div class="header-stamp">'), false);
  assert.equal(html.includes('<div class="ic-ghs-panel'), false);
  assert.equal(html.includes('<div class="ghs-details-grid">'), false);
  assert.equal(html.includes('<div class="ic-safety-strip'), false);
  assert.equal(html.includes('<div class="rules-box'), false);
  assert.equal(html.includes('<div class="fiscal-close-box">'), false);
  assert.equal(html.includes('رصيد افتتاحي مسجل'), false);
  assert.ok(html.includes('ملحق المخبر المكلف'));
  assert.equal(html.includes('مدير الثانوية'), false);
});

test('buildChemicalStockCardsHtml applies copies, theme, monochrome, borders, watermark, and footer', () => {
  const html = buildChemicalStockCardsHtml([SAMPLE_CHEMICAL], SCHOOL_INFO, {
    settings: {
      ...DEFAULT_PRINT_SETTINGS,
      layout: {
        ...DEFAULT_PRINT_SETTINGS.layout,
        paperSize: 'a4',
        orientation: 'landscape',
        copies: 2,
        gutterMm: 10,
      },
      appearance: {
        ...DEFAULT_PRINT_SETTINGS.appearance,
        colorMode: 'blackAndWhite',
        borderStyle: 'double_official',
        tableStriped: true,
        watermark: 'draft',
        showPageNumbers: true,
        showPrintDateTime: true,
      },
    },
    cardOptions: {
      accentTheme: 'ministry_green',
    },
  });

  assert.ok(html.includes('5.10.2-001-1'));
  assert.ok(html.includes('5.10.2-001-2'));
  assert.ok(html.includes('width: 297mm;'));
  assert.ok(html.includes('height: 210mm;'));
  assert.ok(html.includes('3.5px double #000000'));
  assert.ok(html.includes('nth-child(even)'));
  assert.ok(html.includes('<div class="pcard-watermark"><span>مسودة</span></div>'));
  assert.ok(html.includes('بطاقة 1 من 4'));
  assert.ok(html.includes('طُبع بتاريخ:'));
  assert.ok(html.includes('padding-right: 16mm;'));
  assert.ok(html.includes('padding-left: 16mm;'));
  assert.ok(html.includes('padding-left: 16mm !important;'));
  assert.ok(html.includes('margin: -6mm -6mm 1.5mm -16mm;'));
  assert.ok(html.includes('margin: -6mm -6mm 2.5mm -16mm;'));
});
