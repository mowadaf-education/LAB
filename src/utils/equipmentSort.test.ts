import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getPriceNumeric,
  getDateNumeric,
  getSerialNumeric,
  normalizeArabicForSort,
  sortEquipmentItems,
} from './equipmentSort';

describe('equipmentSort utilities', () => {
  it('parses prices, dates, and serial numbers reliably', () => {
    assert.equal(getPriceNumeric('12,500 دج'), 12500);
    assert.equal(getPriceNumeric(null), -1);
    assert.ok(getDateNumeric('2025-03-15') > getDateNumeric('10/01/2024'));
    assert.equal(getDateNumeric('---'), -1);
    assert.equal(getSerialNumeric('INV-0042'), 42);
    assert.equal(normalizeArabicForSort('أجهزة مخبرية'), 'اجهزه مخبريه');
  });

  it('sorts numeric prices and dates while keeping missing values at the bottom in both directions', () => {
    const items = [
      { id: '1', price: '100', serialNumber: 'A-10', registrationDate: '2023-01-01' },
      { id: '2', price: '', serialNumber: 'A-2', registrationDate: '---' },
      { id: '3', price: '500', serialNumber: 'A-3', registrationDate: '2025-06-01' },
    ];

    const ascPrice = sortEquipmentItems(items, 'price', 'asc').map(i => i.id);
    assert.deepEqual(ascPrice, ['1', '3', '2']);

    const descPrice = sortEquipmentItems(items, 'price', 'desc').map(i => i.id);
    assert.deepEqual(descPrice, ['3', '1', '2']);

    const descDate = sortEquipmentItems(items, 'registrationDate', 'desc').map(i => i.id);
    assert.deepEqual(descDate, ['3', '1', '2']);

    const ascSerial = sortEquipmentItems(items, 'serialNumber', 'asc').map(i => i.id);
    assert.deepEqual(ascSerial, ['2', '3', '1']);
  });
});
