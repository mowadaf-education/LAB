import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeInventoryStatusCategory,
  isInventoryCardIncomplete,
  computeInventoryCardStats,
  extractUniqueFieldOptions,
  buildInventoryCardsCsv,
  buildUnifiedInventoryCsv,
  computeInventoryDashboardSummary,
  InventoryCardRecord,
} from './inventoryRegistryUtils';
import { Equipment } from '../types/equipment';
import { Chemical } from '../types/chemicals';
import { GlasswareItem } from '../lib/api/glassware';
import { MaintenanceLog } from '../lib/api/maintenance';

const sampleCards: InventoryCardRecord[] = [
  {
    id: '1',
    serialNumber: 'INV-001',
    name: 'مجهر ضوئي',
    foundationalInventory: '2022',
    decennialReview: '2026',
    totalQuantity: 4,
    supplier: 'الديوان الوطني',
    price: '25000',
    location: 'مخبر الفيزياء',
    status: 'جيدة',
    notes: 'بحالة ممتازة',
  },
  {
    id: '2',
    serialNumber: 'INV-002',
    name: 'راسم اهتزاز مهبطي',
    foundationalInventory: '2020',
    decennialReview: '',
    totalQuantity: 2,
    supplier: 'مؤسسة التجهيز',
    price: '45000',
    location: '',
    status: 'تحتاج صيانة',
    notes: 'ملاحظة, تجربة',
  },
  {
    id: '3',
    serialNumber: 'INV-003',
    name: 'مولد توتر منخفض',
    foundationalInventory: '2018',
    decennialReview: '2026',
    totalQuantity: 1,
    supplier: 'الديوان الوطني',
    price: '12000',
    location: 'مخبر الكيمياء',
    status: 'عاطلة',
    notes: '',
  },
];

describe('inventoryRegistryUtils', () => {
  it('normalizes Arabic and English equipment statuses into categories', () => {
    assert.equal(normalizeInventoryStatusCategory('جيدة'), 'functional');
    assert.equal(normalizeInventoryStatusCategory('functional'), 'functional');
    assert.equal(normalizeInventoryStatusCategory('تحتاج صيانة'), 'maintenance');
    assert.equal(normalizeInventoryStatusCategory('في الإصلاح'), 'maintenance');
    assert.equal(normalizeInventoryStatusCategory('needs_inspection'), 'maintenance');
    assert.equal(normalizeInventoryStatusCategory('عاطلة'), 'broken');
    assert.equal(normalizeInventoryStatusCategory('مفقودة'), 'broken');
    assert.equal(normalizeInventoryStatusCategory('written_off'), 'broken');
  });

  it('detects incomplete cards and computes card stats + total value accurately', () => {
    assert.equal(isInventoryCardIncomplete(sampleCards[0]), false);
    assert.equal(isInventoryCardIncomplete(sampleCards[1]), true);

    const stats = computeInventoryCardStats(sampleCards);
    assert.equal(stats.total, 3);
    assert.equal(stats.good, 1);
    assert.equal(stats.maintenance, 1);
    assert.equal(stats.broken, 1);
    assert.equal(stats.incomplete, 1);
    assert.equal(stats.completeCount, 2);
    assert.equal(stats.completionRate, 67);
    assert.equal(stats.totalUnits, 7);
    assert.equal(stats.totalValue, 4 * 25000 + 2 * 45000 + 1 * 12000);
  });

  it('extracts sorted unique suppliers and locations', () => {
    assert.deepEqual(extractUniqueFieldOptions(sampleCards, 'supplier'), ['الديوان الوطني', 'مؤسسة التجهيز']);
    assert.deepEqual(extractUniqueFieldOptions(sampleCards, 'location'), ['مخبر الفيزياء', 'مخبر الكيمياء']);
  });

  it('builds UTF-8 BOM CSV with escaped commas and quotes', () => {
    const csv = buildInventoryCardsCsv(sampleCards);
    assert.ok(csv.startsWith('\uFEFF'));
    const lines = csv.slice(1).split('\n');
    assert.equal(lines.length, 4);
    assert.ok(lines[0].includes('رقم الجرد العام'));
    assert.ok(lines[2].includes('"ملاحظة, تجربة"'));
  });

  it('builds unified multi-store CSV and dashboard summary alerts', () => {
    const equipment: Equipment[] = [
      {
        id: 'e1',
        name: 'جهاز قياس',
        type: 'tech',
        serialNumber: '01',
        status: 'functional',
        totalQuantity: 3,
        availableQuantity: 3,
        brokenQuantity: 0,
        registrationDate: '2024',
        decennialReview: '2026',
        source: 'الديوان',
        location: 'مخبر 1',
      },
      {
        id: 'e2',
        name: 'ميزان إلكتروني',
        type: 'other',
        serialNumber: '02',
        status: 'maintenance',
        totalQuantity: 1,
        availableQuantity: 0,
        brokenQuantity: 0,
      },
      {
        id: 'g1',
        name: 'بيشر 250 مل',
        type: 'glassware',
        serialNumber: 'G-1',
        status: 'functional',
        totalQuantity: 10,
        availableQuantity: 10,
        brokenQuantity: 0,
      },
    ];

    const chemicals: Chemical[] = [
      {
        id: 'c1',
        nameEn: 'HCl',
        nameAr: 'حمض كلور الماء',
        formula: 'HCl',
        unit: 'L',
        quantity: 0,
        state: 'سائل',
        hazardClass: 'أكال',
        ghs: ['GHS05'],
        shelf: 'A1',
        expiryDate: '2026-01-01',
        notes: '',
      },
    ];

    const glassware: GlasswareItem[] = [
      {
        id: 'gl1',
        designationFr: 'Bécher',
        nameAr: 'كأس بيشر',
        type: 'أواني',
        unit: 'قطعة',
        quantity: 12,
        status: 'مكسورة',
        location: 'خزانة 2',
        notes: '',
      },
    ];

    const maintenance: MaintenanceLog[] = [
      {
        id: 'm1',
        equipmentName: 'ميزان إلكتروني',
        issue: 'معايرة',
        status: 'pending',
        priority: 'high',
        startDate: '2026-10-01',
      },
    ];

    const summary = computeInventoryDashboardSummary({
      equipment,
      chemicals,
      glassware,
      maintenance,
      now: new Date('2026-11-28T00:00:00Z'),
    });

    assert.equal(summary.equipmentCount, 2);
    assert.equal(summary.equipmentUnits, 4);
    assert.equal(summary.techEquipmentCount, 1);
    assert.equal(summary.equipmentAttentionCount, 1);
    assert.equal(summary.incompleteCardsCount, 1);
    assert.equal(summary.chemicalsCount, 1);
    assert.equal(summary.chemicalsLowCount, 1);
    assert.equal(summary.chemicalsExpiringCount, 1);
    assert.equal(summary.glasswareCount, 1);
    assert.equal(summary.glasswareIssuesCount, 1);
    assert.equal(summary.activeMaintenanceCount, 1);
    assert.equal(summary.alerts.length, 4);

    const unifiedCsv = buildUnifiedInventoryCsv({ equipment, chemicals, glassware });
    assert.ok(unifiedCsv.startsWith('\uFEFF'));
    assert.ok(unifiedCsv.includes('حمض كلور الماء'));
    assert.ok(unifiedCsv.includes('كأس بيشر'));
    assert.ok(!unifiedCsv.includes('بيشر 250 مل'));
  });
});
