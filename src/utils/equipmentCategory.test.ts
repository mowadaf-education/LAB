import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyEquipmentType,
  countEquipmentByType,
  getEquipmentCategoryFrenchFallback,
  resolveEffectiveEquipmentType,
} from './equipmentCategory';
import { EQUIPMENT_TYPE_OPTIONS, getEquipmentTypeLabel } from '../types/equipment';

describe('equipmentCategory classification engine', () => {
  it('provides Arabic labels for all 10 equipment categories', () => {
    assert.equal(EQUIPMENT_TYPE_OPTIONS.length, 10);
    for (const opt of EQUIPMENT_TYPE_OPTIONS) {
      assert.ok(getEquipmentTypeLabel(opt.value).length > 0);
      assert.ok(getEquipmentCategoryFrenchFallback(opt.value).length > 0);
    }
  });

  it('classifies diverse Algerian school lab equipment accurately instead of falling back to other', () => {
    assert.equal(classifyEquipmentType({ name: 'بيشر زجاجي 250 ml' }), 'glassware');
    assert.equal(classifyEquipmentType({ name: 'حوجلة عيارية 100 ml' }), 'glassware');
    assert.equal(classifyEquipmentType({ name: 'مجهر ضوئي ثنائي العين' }), 'optics');
    assert.equal(classifyEquipmentType({ name: 'موشور زجاجي متساوي الأضلاع' }), 'optics');
    assert.equal(classifyEquipmentType({ name: 'ميزان إلكتروني دقيق 0.01 غ' }), 'measurement');
    assert.equal(classifyEquipmentType({ name: 'دينامومتر 5 نيوتن' }), 'measurement');
    assert.equal(classifyEquipmentType({ name: 'راسم الاهتزاز المهبطي ثنائي المسار' }), 'tech');
    assert.equal(classifyEquipmentType({ name: 'مولد التوترات المنخفضة GBF' }), 'tech');
    assert.equal(classifyEquipmentType({ name: 'واجهة ExAO مع لاقط الضغط' }), 'it_exao');
    assert.equal(classifyEquipmentType({ name: 'حاسوب محمول للمخبر' }), 'it_exao');
    assert.equal(classifyEquipmentType({ name: 'مجسم تشريحي للقلب' }), 'biology');
    assert.equal(classifyEquipmentType({ name: 'مجموعة صخور ومعادن' }), 'biology');
    assert.equal(classifyEquipmentType({ name: 'موقد بنسن غازي' }), 'tools');
    assert.equal(classifyEquipmentType({ name: 'حامل ثلاثي وملاقط مخبرية' }), 'tools');
    assert.equal(classifyEquipmentType({ name: 'مطفأة حريق CO2' }), 'safety');
    assert.equal(classifyEquipmentType({ name: 'نظارات واقية للمواد الكيميائية' }), 'safety');
    assert.equal(classifyEquipmentType({ name: 'طاولة مخبرية مقاومة للأحماض' }), 'furniture');
  });

  it('automatically upgrades legacy other-typed items when name identifies a real category unless manually locked', () => {
    const legacyMicroscope = resolveEffectiveEquipmentType({
      name: 'مجهر ضوئي',
      type: 'other',
    });
    assert.equal(legacyMicroscope, 'optics');

    const manuallyLocked = resolveEffectiveEquipmentType({
      name: 'مجهر ضوئي',
      type: 'other',
      typeManuallySet: true,
    });
    assert.equal(manuallyLocked, 'other');

    const forced = resolveEffectiveEquipmentType(
      { name: 'مجهر ضوئي', type: 'tech', typeManuallySet: true },
      true
    );
    assert.equal(forced, 'optics');
  });

  it('counts equipment accurately across categories', () => {
    const counts = countEquipmentByType([
      { name: 'بيشر 100 ml', type: 'other' },
      { name: 'ميزان إلكتروني', type: 'other' },
      { name: 'مطفأة حريق', type: 'safety' },
    ]);
    assert.equal(counts.glassware, 1);
    assert.equal(counts.measurement, 1);
    assert.equal(counts.safety, 1);
    assert.equal(counts.other, 0);
  });
});
