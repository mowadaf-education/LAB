import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { GLASSWARE_CATALOG_DATA, GlasswareCatalogTemplate } from '../data/glasswareCatalogData';
import {
  sortGlasswareCatalog,
  sortGlasswareItems,
} from './glasswareSortUtils';

const MOCK_CATALOG: GlasswareCatalogTemplate[] = GLASSWARE_CATALOG_DATA.slice(0, 6).map((item) => ({
  ...item,
  image: `/mock/${item.imageKey}.jpg`,
}));

describe('glasswareSortUtils', () => {
  const sampleItems = [
    {
      id: '1',
      nameAr: 'بيشر 250 ml',
      designationFr: 'Bécher 250 ml',
      type: 'بيشر',
      quantity: 8,
      status: 'مكسورة' as const,
      location: 'الرف B2',
    },
    {
      id: '2',
      nameAr: 'بيشر 50 ml',
      designationFr: 'Bécher 50 ml',
      type: 'بيشر',
      quantity: 20,
      status: 'جيدة' as const,
      location: 'الرف A1',
    },
    {
      id: '3',
      nameAr: 'سحاحة 50 ml',
      designationFr: 'Burette 50 ml',
      type: 'سحاحة',
      quantity: 4,
      status: 'تحتاج إصلاح' as const,
      location: 'الرف C1',
    },
  ];

  it('preserves original order when sortField is default and avoids mutating input', () => {
    const copy = [...sampleItems];
    const result = sortGlasswareItems(sampleItems, 'default', 'asc');
    assert.deepEqual(result.map((i) => i.id), ['1', '2', '3']);
    assert.notEqual(result, sampleItems);
    assert.deepEqual(sampleItems, copy);
  });

  it('sorts Arabic and French names using natural numeric order', () => {
    const byNameAsc = sortGlasswareItems(sampleItems, 'nameAr', 'asc');
    assert.deepEqual(byNameAsc.map((i) => i.id), ['2', '1', '3']);

    const byFrDesc = sortGlasswareItems(sampleItems, 'designationFr', 'desc');
    assert.deepEqual(byFrDesc.map((i) => i.id), ['3', '1', '2']);
  });

  it('sorts quantities numerically and statuses by operational health order', () => {
    const byQtyDesc = sortGlasswareItems(sampleItems, 'quantity', 'desc');
    assert.deepEqual(byQtyDesc.map((i) => i.id), ['2', '1', '3']);

    const byStatusAsc = sortGlasswareItems(sampleItems, 'status', 'asc');
    assert.deepEqual(byStatusAsc.map((i) => i.id), ['2', '3', '1']);
  });

  it('sorts catalog templates by name, category, and stock count', () => {
    const byStock = sortGlasswareCatalog(MOCK_CATALOG, 'stock_desc', (tpl) =>
      tpl.id === MOCK_CATALOG[2].id ? 12 : 0
    );
    assert.equal(byStock[0].id, MOCK_CATALOG[2].id);

    const byNameAsc = sortGlasswareCatalog(MOCK_CATALOG, 'nameAr_asc');
    assert.equal(byNameAsc.length, MOCK_CATALOG.length);
  });
});
