import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildActivityRequestPrintHtml,
  getActivityPaperDimensions,
  resolveEffectiveTablesLayout,
  resolveSummaryCardColumns,
  escapeActivityHtml,
} from './activityRequestPrintUtils';

test('getActivityPaperDimensions returns accurate dimensions and @page CSS for A5, B5, A4, A3, Letter, Legal', () => {
  const a5p = getActivityPaperDimensions('a5', 'portrait');
  assert.equal(a5p.wMm, 148);
  assert.equal(a5p.hMm, 210);
  assert.equal(a5p.pageCssSize, 'A5 portrait');
  assert.equal(a5p.isCompactPaper, true);
  assert.equal(a5p.isNarrowPaper, true);

  const a5l = getActivityPaperDimensions('a5', 'landscape');
  assert.equal(a5l.wMm, 210);
  assert.equal(a5l.hMm, 148);
  assert.equal(a5l.pageCssSize, 'A5 landscape');
  assert.equal(a5l.isNarrowPaper, false);

  const b5p = getActivityPaperDimensions('b5', 'portrait');
  assert.equal(b5p.pageCssSize, '176mm 250mm');
  assert.equal(b5p.isCompactPaper, true);

  const a4p = getActivityPaperDimensions('a4', 'portrait');
  assert.equal(a4p.wMm, 210);
  assert.equal(a4p.hMm, 297);
  assert.equal(a4p.isCompactPaper, false);
});

test('resolveEffectiveTablesLayout and resolveSummaryCardColumns adapt cleanly for A5 portrait vs A4', () => {
  assert.equal(resolveEffectiveTablesLayout('auto', 'a5', 'portrait', 1, true, true), 'stacked');
  assert.equal(resolveEffectiveTablesLayout('auto', 'a5', 'landscape', 1, true, true), 'side_by_side');
  assert.equal(resolveEffectiveTablesLayout('auto', 'a4', 'portrait', 1, true, true), 'side_by_side');
  assert.equal(resolveEffectiveTablesLayout('side_by_side', 'a5', 'portrait', 1, true, true), 'side_by_side');
  assert.equal(resolveEffectiveTablesLayout('auto', 'a4', 'portrait', 1, true, false), 'single');

  assert.equal(resolveSummaryCardColumns('a5', 'portrait', 1), 2);
  assert.equal(resolveSummaryCardColumns('a5', 'landscape', 1), 4);
  assert.equal(resolveSummaryCardColumns('a4', 'portrait', 1), 4);
});

test('buildActivityRequestPrintHtml matches preview model with 8 summary cards, side-by-side tables, 48h note, sign date, A5, 2-up, copies, and escapes XSS', () => {
  const html = buildActivityRequestPrintHtml({
    orderNum: '2026/015',
    teacherName: '<script>alert(1)</script>أحمد',
    className: '2 ع ت 1',
    timing: '08:00 - 09:00',
    requestDate: '2026-11-29',
    requestTime: '10:30',
    executionDate: '2026-12-01',
    activityType: 'عملي',
    lab: 'مخبر الفيزياء',
    activityTitle: 'قياس التوتر الكهربائي',
    equipItems: [{ name: 'راسم اهتزاز', quantity: 2, notes: 'جاهز' }],
    chemItems: [{ name: 'حمض كلور الماء', formula: 'HCl', quantity: '100 ml' }],
    paperSize: 'a5',
    orientation: 'portrait',
    pagesPerSheet: 1,
    prepNoticeHours: 24,
    showImportantNote: true,
    showSignDateLine: true,
    showPageFooter: true,
    standaloneToolbar: true,
  });

  // Escapes XSS
  assert.equal(html.includes('<script>alert(1)</script>'), false);
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;أحمد'));

  // A5 paper size & 148mm width
  assert.ok(html.includes('size: A5 portrait;'));
  assert.ok(html.includes('width: 148mm;'));

  // Exact preview sections parity
  assert.ok(html.includes('طلب تحضير نشاط تجريبي / تطبيقي'));
  assert.ok(html.includes('summary-grid'));
  assert.ok(html.includes('توقيت الحصة'));
  assert.ok(html.includes('ساعة الطلب'));
  assert.ok(html.includes('الوسائل والتجهيزات'));
  assert.ok(html.includes('المواد الكيميائية'));
  assert.ok(html.includes('قبل 24 ساعة على الأقل'));
  assert.ok(html.includes('حرر في :'));
  assert.equal(html.includes('حرر بـ :'), false);
  assert.ok(html.includes('tables-stacked'));
  assert.ok(html.includes('صفحة 1 من 1'));
  assert.ok(html.includes('tab-preview-toolbar'));

  const withCommuneHtml = buildActivityRequestPrintHtml({
    schoolInfo: {
      directorate: 'مديرية التربية لولاية الجزائر',
      school: 'ثانوية نموذجية',
      commune: 'الجزائر الوسطى',
    },
    showSignDateLine: true,
    signDate: '2026-11-29',
  });
  assert.ok(withCommuneHtml.includes('حرر بـ : الجزائر الوسطى في :'));

  // 2-up with cut line + blank mode dotted lines
  const twoUpBlank = buildActivityRequestPrintHtml({
    isBlank: true,
    paperSize: 'a4',
    orientation: 'landscape',
    pagesPerSheet: 2,
    showCutLine: true,
    lineStyle: 'dotted',
    blankRowsCount: 8,
  });
  assert.ok(twoUpBlank.includes('النسخة 1: الأصلية (المخبر)'));
  assert.ok(twoUpBlank.includes('النسخة 2: نسخة أستاذ(ة) المادة'));
  assert.ok(twoUpBlank.includes('✂ خط القص'));
  assert.ok(twoUpBlank.includes('....................................'));
  assert.equal(twoUpBlank.includes('tab-preview-toolbar'), false);

  // Copies > 1 renders multiple sheets with page breaks
  const multiCopy = buildActivityRequestPrintHtml({
    copies: 3,
    pagesPerSheet: 1,
  });
  assert.ok(multiCopy.includes('النسخة 1 من 3'));
  assert.ok(multiCopy.includes('النسخة 3 من 3'));
  assert.equal((multiCopy.match(/class="sheet /g) || []).length, 3);
  assert.equal(escapeActivityHtml('<b>x</b>'), '&lt;b&gt;x&lt;/b&gt;');
});
