import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRtlAutoTableData,
  getRtlItemCenterX,
  getRtlItemLeftX,
} from './pdfRtlUtils';

test('buildRtlAutoTableData reverses headers and body columns for RTL rendering', () => {
  const result = buildRtlAutoTableData({
    headers: ['الرقم', 'اسم المادة', 'الكمية', 'ملاحظات'],
    rows: [
      ['1', 'حمض الكلور', '500 مل', 'سليم'],
      ['2', 'هيدروكسيد الصوديوم', null, undefined],
    ],
  });

  assert.deepEqual(result.head, [['ملاحظات', 'الكمية', 'اسم المادة', 'الرقم']]);
  assert.deepEqual(result.body, [
    ['سليم', '500 مل', 'حمض الكلور', '1'],
    ['—', '—', 'هيدروكسيد الصوديوم', '2'],
  ]);
});

test('buildRtlAutoTableData pads short rows before reversing so columns stay aligned', () => {
  const result = buildRtlAutoTableData({
    headers: ['رقم', 'اسم الجهاز', 'الكمية', 'ملاحظات'],
    rows: [['', '', '']],
    formatCell: (v) => String(v ?? '').trim(),
  });

  assert.deepEqual(result.head, [['ملاحظات', 'الكمية', 'اسم الجهاز', 'رقم']]);
  assert.deepEqual(result.body, [['—', '', '', '']]);
});

test('buildRtlAutoTableData remaps columnStyles for headerless 2-column key-value tables', () => {
  const labelStyle = { fontStyle: 'bold', cellWidth: 50 };
  const valueStyle = { halign: 'right' };

  const result = buildRtlAutoTableData({
    rows: [
      ['عنوان الوثيقة', 'منشور وزاري'],
      ['المرجع', '2026/01'],
    ],
    columnStyles: {
      0: labelStyle,
      1: valueStyle,
    },
  });

  assert.equal(result.head, undefined);
  assert.deepEqual(result.body, [
    ['منشور وزاري', 'عنوان الوثيقة'],
    ['2026/01', 'المرجع'],
  ]);
  assert.deepEqual(result.columnStyles, {
    1: labelStyle,
    0: valueStyle,
  });
});

test('RTL horizontal coordinate helpers place index 0 on the right side', () => {
  const pageWidth = 210;
  const margin = 14;
  const colWidth = (pageWidth - margin * 2) / 3;

  const firstLeftX = getRtlItemLeftX(pageWidth, margin, 0, colWidth);
  const thirdLeftX = getRtlItemLeftX(pageWidth, margin, 2, colWidth);
  assert.ok(firstLeftX > thirdLeftX);
  assert.equal(Math.round(thirdLeftX), margin);

  const firstCenterX = getRtlItemCenterX(pageWidth, margin, 0, colWidth);
  const thirdCenterX = getRtlItemCenterX(pageWidth, margin, 2, colWidth);
  assert.ok(firstCenterX > thirdCenterX);
});
