import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countEquipmentByStatus,
  EQUIPMENT_STATUS_PRINT_META,
  filterEquipmentByStatus,
  getEquipmentStatusPrintMeta,
} from './equipmentStatusPrint';
import { Equipment, EQUIPMENT_STATUS_OPTIONS } from '../types/equipment';

const SAMPLE_ITEMS: Equipment[] = [
  {
    id: '1',
    name: 'مجهر ضوئي',
    type: 'tech',
    serialNumber: '001',
    status: 'functional',
    totalQuantity: 5,
    availableQuantity: 5,
    brokenQuantity: 0,
  },
  {
    id: '2',
    name: 'أوسيلوسكوب',
    type: 'tech',
    serialNumber: '002',
    status: 'maintenance',
    totalQuantity: 2,
    availableQuantity: 1,
    brokenQuantity: 1,
  },
  {
    id: '3',
    name: 'بيشر 250 ml',
    type: 'glassware',
    serialNumber: '003',
    status: 'broken',
    totalQuantity: 4,
    availableQuantity: 0,
    brokenQuantity: 4,
  },
  {
    id: '4',
    name: 'مولد GBF قديم',
    type: 'tech',
    serialNumber: '004',
    status: 'written_off',
    totalQuantity: 1,
    availableQuantity: 0,
    brokenQuantity: 1,
  },
  {
    id: '5',
    name: 'أمبير متر',
    type: 'tech',
    serialNumber: '005',
    status: 'functional',
    totalQuantity: 6,
    availableQuantity: 6,
    brokenQuantity: 0,
  },
];

test('EQUIPMENT_STATUS_PRINT_META covers every EquipmentStatus option with Arabic and French titles', () => {
  assert.equal(EQUIPMENT_STATUS_PRINT_META.length, EQUIPMENT_STATUS_OPTIONS.length);
  for (const option of EQUIPMENT_STATUS_OPTIONS) {
    const meta = getEquipmentStatusPrintMeta(option.value);
    assert.equal(meta.status, option.value);
    assert.ok(meta.menuLabel.length > 0);
    assert.ok(meta.titleAr.length > 0);
    assert.ok(meta.titleFr.length > 0);
    assert.equal(meta.titleFr, meta.titleFr.toUpperCase());
  }
});

test('filterEquipmentByStatus and countEquipmentByStatus partition items accurately by status', () => {
  const counts = countEquipmentByStatus(SAMPLE_ITEMS);
  assert.equal(counts.functional, 2);
  assert.equal(counts.maintenance, 1);
  assert.equal(counts.broken, 1);
  assert.equal(counts.written_off, 1);
  assert.equal(counts.needs_inspection, 0);
  assert.equal(counts.missing, 0);

  const functionalItems = filterEquipmentByStatus(SAMPLE_ITEMS, 'functional');
  assert.deepEqual(
    functionalItems.map((i) => i.id),
    ['1', '5']
  );

  const brokenItems = filterEquipmentByStatus(SAMPLE_ITEMS, 'broken');
  assert.deepEqual(
    brokenItems.map((i) => i.id),
    ['3']
  );
});
