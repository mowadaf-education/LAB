import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CATEGORY_A_SECTIONS_1963,
  CATEGORY_C_SECTIONS_1963,
  INVENTORY_CATEGORIES_1963,
  SPECIAL_CATEGORY_SECTIONS_1963,
  extractSectionCode,
  resolveInventoryCardClassification,
} from './inventoryCardClassification';

test('1963 TE SD 10 N 2145 defines all 4 categories (A, B, C, D) and complete sections A1-A14 & C1-C11', () => {
  assert.deepEqual(Object.keys(INVENTORY_CATEGORIES_1963), ['A', 'B', 'C', 'D']);
  assert.equal(INVENTORY_CATEGORIES_1963.A.cardColorFr, 'Blanc');
  assert.equal(INVENTORY_CATEGORIES_1963.B.cardColorFr, 'Blanc + Jaune');
  assert.equal(INVENTORY_CATEGORIES_1963.C.cardColorFr, 'Blanc + Rose');
  assert.equal(INVENTORY_CATEGORIES_1963.D.cardColorFr, 'Blanc + Vert');
  assert.equal(INVENTORY_CATEGORIES_1963.C.sectionsScopeAr, 'الأقسام C1 إلى C11+');

  assert.equal(CATEGORY_A_SECTIONS_1963.length, 14);
  assert.deepEqual(
    CATEGORY_A_SECTIONS_1963.map((s) => s.code),
    ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10', 'A11', 'A12', 'A13', 'A14']
  );

  assert.equal(CATEGORY_C_SECTIONS_1963.length, 11);
  assert.deepEqual(
    CATEGORY_C_SECTIONS_1963.map((s) => s.code),
    ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'C11']
  );

  assert.deepEqual(
    SPECIAL_CATEGORY_SECTIONS_1963.map((s) => s.code),
    ['B', 'D']
  );
});

test('extractSectionCode extracts A1..A14+, B, C1..C11+, and D1..Dn codes from serial numbers and labels', () => {
  assert.equal(extractSectionCode('A2-125'), 'A2');
  assert.equal(extractSectionCode('A13/008'), 'A13');
  assert.equal(extractSectionCode('C1-014'), 'C1');
  assert.equal(extractSectionCode('C12 — الإعلام الآلي'), 'C12');
  assert.equal(extractSectionCode('D14-57'), 'D14');
  assert.equal(extractSectionCode('B — Série unique'), 'B');
  assert.equal(extractSectionCode('2026/042'), null);
});

test('resolveInventoryCardClassification classifies didactic equipment, furniture A1-A14, library B, and workshop D per 1963 rules', () => {
  const oscilloscope = resolveInventoryCardClassification({
    serialNumber: '2026/011',
    name: 'راسم الاهتزاز المهبطي',
  });
  assert.equal(oscilloscope.categoryCode, 'C');
  assert.equal(oscilloscope.sectionCode, 'C1');
  assert.equal(oscilloscope.sectionsScopeAr, 'الأقسام C1 إلى C11+');
  assert.equal(oscilloscope.fichierAr, 'الفئة (جـ) — الوسائل التعليمية');
  assert.ok(oscilloscope.sectionAr.startsWith('C1 — '));

  const microscope = resolveInventoryCardClassification({
    serialNumber: 'C4-022',
    name: 'مجهر ضوئي',
  });
  assert.equal(microscope.categoryCode, 'C');
  assert.equal(microscope.sectionCode, 'C4');

  const officeDesk = resolveInventoryCardClassification({
    serialNumber: 'A2-125',
    name: 'مكتب إداري',
    type: 'furniture',
  });
  assert.equal(officeDesk.categoryCode, 'A');
  assert.equal(officeDesk.sectionCode, 'A2');
  assert.equal(officeDesk.cardColorAr, 'بيضاء');
  assert.ok(officeDesk.sectionFr.toLowerCase().includes('bureau'));

  const kitchenEquip = resolveInventoryCardClassification({
    serialNumber: '099',
    name: 'تجهيز مطبخ',
    type: 'furniture',
  });
  assert.equal(kitchenEquip.categoryCode, 'A');
  assert.equal(kitchenEquip.sectionCode, 'A5');

  const libraryBook = resolveInventoryCardClassification(
    { serialNumber: '041', name: 'موسوعة الفيزياء' },
    { fichier: INVENTORY_CATEGORIES_1963.B.displayBilingual }
  );
  assert.equal(libraryBook.categoryCode, 'B');
  assert.equal(libraryBook.sectionCode, 'B');
  assert.equal(libraryBook.sectionAr, 'سلسلة وحيدة (بدون فروع)');
  assert.equal(libraryBook.sectionFr, 'Série unique (Sans sections)');

  const workshopLathe = resolveInventoryCardClassification({
    serialNumber: 'D14-57',
    name: 'آلة خراطة الورشة',
  });
  assert.equal(workshopLathe.categoryCode, 'D');
  assert.equal(workshopLathe.sectionCode, 'D14');
  assert.equal(workshopLathe.cardColorFr, 'Blanc + Vert');
  assert.ok(workshopLathe.sectionAr.includes('D14'));
});
