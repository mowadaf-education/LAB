import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEquipmentListPrintContext,
  buildEquipmentPrintPreviewPayload,
} from './equipmentPrintData';
import type { Equipment } from '../types/equipment';

const SAMPLE_EQUIPMENT: Equipment[] = [
  {
    id: 'eq-1',
    name: 'جهاز الطرد المركزي',
    type: 'tech',
    serialNumber: 'INV-001',
    status: 'functional',
    totalQuantity: 2,
    availableQuantity: 2,
    brokenQuantity: 0,
    price: '18500',
    location: 'خزانة الأجهزة 1',
    notes: 'يعمل بكفاءة',
    smartDescriptionAr: 'يستخدم مع أنبوب اختبار وبيشر',
  },
  {
    id: 'eq-2',
    name: 'بيشر 250 ml',
    type: 'glassware',
    serialNumber: 'INV-002',
    status: 'broken',
    totalQuantity: 10,
    availableQuantity: 4,
    brokenQuantity: 6,
    price: '450',
    location: 'رف الزجاجيات B',
    notes: '6 قطع مكسورة',
  },
  {
    id: 'eq-3',
    name: 'محرار رقمي',
    type: 'measurement',
    serialNumber: 'INV-003',
    status: 'maintenance',
    totalQuantity: 3,
    availableQuantity: 1,
    brokenQuantity: 2,
    price: '2200',
    location: 'درج القياسات',
    notes: '---',
  },
];

test('buildEquipmentListPrintContext honors active UI status filter, searchTerm, and clean designations/notes', () => {
  const brokenOnly = [SAMPLE_EQUIPMENT[1]];
  const ctx = buildEquipmentListPrintContext({
    allEquipment: SAMPLE_EQUIPMENT,
    filteredEquipment: brokenOnly,
    searchTerm: 'بيشر',
    filterStatus: 'broken',
    filterType: 'glassware',
    schoolName: 'ثانوية الأمير عبد القادر',
    generatedDate: new Date('2026-04-10T09:00:00Z'),
  });

  assert.equal(ctx.effectiveStatusScope, 'broken');
  assert.equal(ctx.title, 'قائمة خاصة بالوسائل التالفة والمقترحة للإسقاط');
  assert.match(ctx.filterSummary || '', /البحث: "بيشر"/);
  assert.match(ctx.filterSummary || '', /الصنف: زجاجيات مخبرية/);
  assert.equal(ctx.rows.length, 1);
  assert.match(ctx.rows[0][3], /بيشر 250 مل/);
  assert.match(ctx.rows[0][4], /BÉCHER/);
  assert.equal(ctx.rows[0][12], '6 قطع مكسورة');
  assert.equal(ctx.pdfRows[0][10], '6 قطع مكسورة');
});

test('buildEquipmentListPrintContext isolates explicit targetStatus menu list and sanitizes placeholder notes', () => {
  const ctx = buildEquipmentListPrintContext({
    allEquipment: SAMPLE_EQUIPMENT,
    filteredEquipment: SAMPLE_EQUIPMENT,
    schoolName: 'متوسطة بن باديس',
    targetStatus: 'maintenance',
    generatedDate: new Date('2026-04-10T09:00:00Z'),
  });

  assert.equal(ctx.targetItems.length, 1);
  assert.equal(ctx.targetItems[0].id, 'eq-3');
  assert.equal(ctx.title, 'قائمة خاصة بالوسائل التعليمية قيد الصيانة والإصلاح');
  assert.equal(ctx.rows[0][12], '—');
  assert.equal(ctx.pdfRows[0][10], '—');

  const preview = buildEquipmentPrintPreviewPayload(ctx, '<html></html>', () => '<html></html>');
  assert.equal(preview.suggestedOrientation, 'landscape');
  assert.equal(preview.rows?.length, 1);
});

test('buildEquipmentListPrintContext keeps centrifuge French designation uncontaminated by smartDescriptionAr', () => {
  const ctx = buildEquipmentListPrintContext({
    allEquipment: SAMPLE_EQUIPMENT,
    filteredEquipment: [SAMPLE_EQUIPMENT[0]],
    schoolName: 'ثانوية المختبر',
  });

  assert.equal(ctx.rows[0][4], 'CENTRIFUGEUSE ÉLECTRIQUE DE LABORATOIRE');
  assert.equal(ctx.rows[0][12], 'يعمل بكفاءة');
});

test('buildEquipmentListPrintContext prints smartNameAr, designationFr, and status-specific مفقودة/مسقط quantity splits', () => {
  const items: Equipment[] = [
    {
      id: 'eq-missing',
      name: 'جهاز قياس عام',
      smartNameAr: 'مقياس التيار المستمر المخبري',
      designationFr: 'ampèremètre de laboratoire',
      type: 'measurement',
      serialNumber: 'INV-M99',
      status: 'missing',
      totalQuantity: 6,
      availableQuantity: 0,
      brokenQuantity: 0,
      location: 'خزانة 4',
    },
    {
      id: 'eq-written-off',
      name: 'مجهر تالف',
      smartNameAr: 'مجهر ضوئي أحادي العينية',
      type: 'optics',
      serialNumber: 'INV-W99',
      status: 'written_off',
      totalQuantity: 3,
      availableQuantity: 0,
      brokenQuantity: 3,
      location: 'المخزن',
    },
  ];

  const missingCtx = buildEquipmentListPrintContext({
    allEquipment: items,
    filteredEquipment: items,
    schoolName: 'ثانوية التجارب',
    targetStatus: 'missing',
  });
  assert.equal(missingCtx.rows.length, 1);
  assert.equal(missingCtx.rows[0][3], 'مقياس التيار المستمر المخبري');
  assert.equal(missingCtx.rows[0][4], 'AMPÈREMÈTRE DE LABORATOIRE');
  assert.equal(missingCtx.rows[0][5], '6 (مفقودة: 6)');

  const writtenOffCtx = buildEquipmentListPrintContext({
    allEquipment: items,
    filteredEquipment: items,
    schoolName: 'ثانوية التجارب',
    targetStatus: 'written_off',
  });
  assert.equal(writtenOffCtx.rows.length, 1);
  assert.equal(writtenOffCtx.rows[0][3], 'مجهر ضوئي أحادي العينية');
  assert.equal(writtenOffCtx.rows[0][5], '3 (مسقط: 3)');
});

