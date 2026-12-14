import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeExportFilename,
  shouldExcludeColumnLabel,
  normalizeTableMatrix,
  buildRecordsForJson,
  buildUniversalPrintPreviewData,
  resolveUnifiedActionButtonClasses,
  resolveDropdownHorizontalAnchor,
} from './universalPageActionsUtils.ts';

test('shouldExcludeColumnLabel excludes empty, selection, and action columns cleanly', () => {
  assert.equal(shouldExcludeColumnLabel(''), true);
  assert.equal(shouldExcludeColumnLabel('إجراءات'), true);
  assert.equal(shouldExcludeColumnLabel('الإجراءات'), true);
  assert.equal(shouldExcludeColumnLabel('خيارات'), true);
  assert.equal(shouldExcludeColumnLabel('تحديد'), true);
  assert.equal(shouldExcludeColumnLabel('Actions'), true);
  assert.equal(shouldExcludeColumnLabel('اسم المادة الكيميائية'), false);
  assert.equal(shouldExcludeColumnLabel('الكمية المتوفرة'), false);
});

test('sanitizeExportFilename builds clean Arabic-safe file names with ISO date suffix', () => {
  assert.equal(
    sanitizeExportFilename('سجل الزجاجيات / المخزون: 2026', 'xlsx', '2026-12-06'),
    'سجل_الزجاجيات_المخزون_2026_2026-12-06.xlsx'
  );
  assert.equal(
    sanitizeExportFilename('   ', '.PDF', '2026-12-06'),
    'تقرير_المخبر_2026-12-06.pdf'
  );
});

test('normalizeTableMatrix strips action/empty columns and empty rows while filling missing cells', () => {
  const { headers, rows } = normalizeTableMatrix(
    ['تحديد', 'الرمز', 'التسمية', 'الكمية', 'إجراءات'],
    [
      ['', 'CH-01', 'حمض كلور الماء', 5, 'تعديل حذف'],
      ['', '', '', '', ''],
      ['', 'CH-02', 'هيدروكسيد الصوديوم', null, 'حذف'],
    ]
  );

  assert.deepEqual(headers, ['الرمز', 'التسمية', 'الكمية']);
  assert.deepEqual(rows, [
    ['CH-01', 'حمض كلور الماء', '5'],
    ['CH-02', 'هيدروكسيد الصوديوم', '—'],
  ]);
});

test('buildRecordsForJson converts matrix into keyed records with metadata', () => {
  const payload = buildRecordsForJson(
    'جرد التجهيزات',
    '/equipment',
    ['الاسم', 'الحالة'],
    [['مجهر ضوئي', 'سليم']],
    [{ label: 'الإجمالي', value: 1 }],
    '2026-12-06T10:00:00.000Z'
  );

  assert.equal(payload.title, 'جرد التجهيزات');
  assert.equal(payload.routePath, '/equipment');
  assert.equal(payload.totalRecords, 1);
  assert.deepEqual(payload.records, [{ الاسم: 'مجهر ضوئي', الحالة: 'سليم' }]);
});

test('buildUniversalPrintPreviewData chooses landscape for wide tables (>= 6 columns)', () => {
  const wide = buildUniversalPrintPreviewData({
    title: 'سجل شامل',
    headers: ['1', '2', '3', '4', '5', '6'],
    rows: [['أ', 'ب', 'ج', 'د', 'هـ', 'و']],
    summaryCards: [],
  });
  assert.equal(wide.suggestedOrientation, 'landscape');

  const narrow = buildUniversalPrintPreviewData({
    title: 'ملخص',
    headers: ['البند', 'القيمة'],
    rows: [['المجموع', '10']],
    summaryCards: [{ label: 'المجموع', value: 10 }],
  });
  assert.equal(narrow.suggestedOrientation, 'portrait');
});

test('resolveUnifiedActionButtonClasses matches requested preset or page custom classes', () => {
  const pill = resolveUnifiedActionButtonClasses({ appearance: 'pill', isOpen: false });
  assert.match(pill, /rounded-full/);

  const soft = resolveUnifiedActionButtonClasses({ appearance: 'soft-2xl', isOpen: false });
  assert.match(soft, /rounded-2xl/);

  const def = resolveUnifiedActionButtonClasses({ appearance: 'default', isOpen: false });
  assert.match(def, /rounded-xl/);

  const custom = resolveUnifiedActionButtonClasses({
    buttonClassName: 'px-4 py-2 rounded-xl bg-surface',
    activeButtonClassName: 'bg-primary/15',
    isOpen: true,
  });
  assert.match(custom, /px-4 py-2 rounded-xl bg-surface/);
  assert.match(custom, /bg-primary\/15/);
});

test('resolveDropdownHorizontalAnchor keeps 288px menus inside viewport across RTL positions', () => {
  // Button near left edge in RTL -> grows rightward cleanly with left-0
  assert.equal(
    resolveDropdownHorizontalAnchor({
      triggerLeft: 24,
      triggerRight: 164,
      viewportWidth: 1280,
      isRtl: true,
    }),
    'left-0'
  );

  // Button stacked on the right edge on narrow tablet -> left-0 would overflow, so switch to right-0
  assert.equal(
    resolveDropdownHorizontalAnchor({
      triggerLeft: 620,
      triggerRight: 750,
      viewportWidth: 768,
      isRtl: true,
    }),
    'right-0'
  );
});

