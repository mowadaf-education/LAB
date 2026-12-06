import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GLASSWARE_CATALOG_DATA,
  GlasswareCatalogTemplate,
} from '../data/glasswareCatalogData';
import {
  buildGlasswareCatalogFallbackSuggestion,
  buildGlasswareSmartUpdatePatch,
  hasGlasswarePatchChanges,
  isGlasswareMissingInfo,
  selectGlasswareSmartUpdateTargets,
} from './glasswareSmartUpdateUtils';

const MOCK_CATALOG: GlasswareCatalogTemplate[] = GLASSWARE_CATALOG_DATA.map((item) => ({
  ...item,
  image: `/mock/${item.imageKey}.jpg`,
}));

describe('glasswareSmartUpdateUtils', () => {
  it('flags items with missing designation, generic type, generic location, or empty notes', () => {
    assert.equal(
      isGlasswareMissingInfo({
        id: '1',
        nameAr: 'بيشر 250 ml',
        designationFr: '',
        type: 'أخرى',
        unit: 'قطعة',
        location: 'خزانة الزجاجيات',
        notes: '',
      }),
      true
    );

    assert.equal(
      isGlasswareMissingInfo({
        id: '2',
        nameAr: 'بيشر مدرج 250 ml',
        designationFr: 'Bécher gradué en verre borosilicaté (250 ml)',
        type: 'بيشر',
        unit: 'قطعة',
        location: 'خزانة الزجاجيات — الرف A1',
        notes: 'زجاج البوروسيليكات 3.3 · يتحمل التسخين المباشر على شبكة',
      }),
      false
    );
  });

  it('selects targets cleanly across selected, missing, and all scopes', () => {
    const items = [
      {
        id: 'a',
        nameAr: 'بيشر 250 ml',
        designationFr: '',
        type: 'أخرى',
        unit: 'قطعة',
        location: 'خزانة الزجاجيات',
        notes: '',
      },
      {
        id: 'b',
        nameAr: 'سحاحة 50 ml',
        designationFr: 'Burette graduée 50 ml',
        type: 'سحاحة',
        unit: 'قطعة',
        location: 'خزانة المعايرة — الرف C1',
        notes: 'تغسل بالماء المقطر بعد كل تجربة',
      },
      {
        id: 'c',
        nameAr: '',
        designationFr: '',
      },
    ];

    assert.deepEqual(
      selectGlasswareSmartUpdateTargets(items, ['b'], 'selected').map((i) => i.id),
      ['b']
    );
    assert.deepEqual(
      selectGlasswareSmartUpdateTargets(items, [], 'missing').map((i) => i.id),
      ['a']
    );
    assert.deepEqual(
      selectGlasswareSmartUpdateTargets(items, [], 'all').map((i) => i.id),
      ['a', 'b']
    );
  });

  it('builds non-destructive patches preserving existing non-placeholder fields and stock quantities', () => {
    const existing = {
      id: 'item-1',
      nameAr: 'بيشر 250 مل مخصص',
      designationFr: '',
      type: 'أخرى',
      unit: 'قطعة',
      location: 'خزانة الزجاجيات',
      notes: 'ملاحظة المخبر الخاصة',
      quantity: 14,
      status: 'جيدة',
    };

    const suggestion = {
      id: 'item-1',
      nameAr: 'بيشر مدرج 250 ml',
      designationFr: 'Bécher gradué en verre borosilicaté 250 ml',
      type: 'بيشر',
      unit: 'قطعة',
      location: 'خزانة الزجاجيات — الرف A1',
      notes: 'زجاج البوروسيليكات 3.3 مقاوم للحرارة',
    };

    const nonDestructive = buildGlasswareSmartUpdatePatch(existing, suggestion, false);
    assert.equal(nonDestructive.nameAr, 'بيشر 250 مل مخصص');
    assert.equal(nonDestructive.designationFr, suggestion.designationFr);
    assert.equal(nonDestructive.type, 'بيشر');
    assert.equal(nonDestructive.location, 'خزانة الزجاجيات — الرف A1');
    assert.equal(nonDestructive.notes, 'ملاحظة المخبر الخاصة');
    assert.equal('quantity' in nonDestructive, false);
    assert.equal('status' in nonDestructive, false);
    assert.equal(hasGlasswarePatchChanges(existing, nonDestructive), true);

    const overwrite = buildGlasswareSmartUpdatePatch(existing, suggestion, true);
    assert.equal(overwrite.nameAr, suggestion.nameAr);
    assert.equal(overwrite.notes, suggestion.notes);
  });

  it('produces catalog fallback enrichment preserving capacity while returning null for unknown items', () => {
    const fallback = buildGlasswareCatalogFallbackSuggestion(
      { id: 'x1', nameAr: 'بيشر 500 ml' },
      MOCK_CATALOG
    );
    assert.ok(fallback);
    assert.ok(fallback.designationFr.includes('500 ml'));
    assert.ok(fallback.notes.length > 10);
    assert.equal(fallback.imageKey, 'beaker');

    const unknown = buildGlasswareCatalogFallbackSuggestion(
      { id: 'x2', nameAr: 'جهاز سوكسلت خاص' },
      MOCK_CATALOG
    );
    assert.equal(unknown, null);
  });

  it('updates imageKey in Smart Update patches when updateImages is enabled or imageKey is missing', () => {
    const existingWithWrongImage = {
      id: 'img-1',
      nameAr: 'قمع فصل 250 ml',
      designationFr: 'Ampoule à décanter 250 ml',
      type: 'قمع فصل',
      unit: 'قطعة',
      location: 'خزانة الفصل والتقطير — الرف E1',
      notes: 'قمع فصل مخروطي بصنبور PTFE',
      imageKey: 'beaker' as const,
    };
    const suggestion = {
      id: 'img-1',
      nameAr: 'قمع فصل 250 ml',
      designationFr: 'Ampoule à décanter 250 ml',
      type: 'قمع فصل',
      unit: 'قطعة',
      location: 'خزانة الفصل والتقطير — الرف E1',
      notes: 'قمع فصل مخروطي بصنبور PTFE',
      imageKey: 'separatory_funnel' as const,
    };

    const nonDestructiveKeep = buildGlasswareSmartUpdatePatch(
      existingWithWrongImage,
      suggestion,
      false,
      { updateImages: false }
    );
    assert.equal(hasGlasswarePatchChanges(existingWithWrongImage, nonDestructiveKeep), false);

    const overwriteImage = buildGlasswareSmartUpdatePatch(
      existingWithWrongImage,
      suggestion,
      false,
      { updateImages: true }
    );
    assert.equal(overwriteImage.imageKey, 'separatory_funnel');
    assert.equal(hasGlasswarePatchChanges(existingWithWrongImage, overwriteImage), true);
  });
});
