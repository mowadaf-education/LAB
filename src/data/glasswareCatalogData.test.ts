import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GLASSWARE_CATALOG_DATA,
  GLASSWARE_CATEGORIES,
  computeCatalogCategoryCounts,
  matchGlasswareCatalogFromList,
} from './glasswareCatalogData.ts';

describe('glasswareCatalogData', () => {
  it('includes all existing and expanded laboratory glassware models with unique IDs and valid fields', () => {
    assert.ok(
      GLASSWARE_CATALOG_DATA.length >= 50,
      `Expected full catalog to include at least 50 models, got ${GLASSWARE_CATALOG_DATA.length}`
    );

    const ids = new Set<string>();
    const validCategories = new Set(
      GLASSWARE_CATEGORIES.filter(c => c.id !== 'all').map(c => c.id)
    );

    for (const item of GLASSWARE_CATALOG_DATA) {
      assert.ok(item.id, 'Catalog item must have an id');
      assert.ok(!ids.has(item.id), `Duplicate catalog id detected: ${item.id}`);
      ids.add(item.id);

      assert.ok(validCategories.has(item.category), `Invalid category ${item.category} on ${item.id}`);
      assert.ok(item.nameAr.trim().length > 0, `Missing nameAr on ${item.id}`);
      assert.ok(item.designationFr.trim().length > 0, `Missing designationFr on ${item.id}`);
      assert.ok(item.capacities.length > 0, `Missing capacities on ${item.id}`);
      assert.ok(
        item.capacities.includes(item.defaultCapacity) ||
          item.capacities.some(c => c.startsWith(item.defaultCapacity)),
        `Default capacity "${item.defaultCapacity}" must belong to capacities on ${item.id}`
      );
      assert.ok(item.keywords.length > 0, `Missing keywords on ${item.id}`);
    }
  });

  it('populates every category in GLASSWARE_CATEGORIES with non-zero counts summing to total', () => {
    const counts = computeCatalogCategoryCounts(GLASSWARE_CATALOG_DATA);
    assert.equal(counts.all, GLASSWARE_CATALOG_DATA.length);

    let sum = 0;
    for (const cat of GLASSWARE_CATEGORIES) {
      if (cat.id === 'all') continue;
      assert.ok(
        (counts[cat.id] || 0) > 0,
        `Category ${cat.id} (${cat.label}) should have at least 1 model`
      );
      sum += counts[cat.id] || 0;
    }
    assert.equal(sum, GLASSWARE_CATALOG_DATA.length);
  });

  it('includes all formerly extra models as first-class catalog entries', () => {
    const formerlyExtraIds = [
      'flat_bottom_flask',
      'distillation_flask_side_arm',
      'buchner_vacuum_flask',
      'buchner_funnel_porcelain',
      'allihn_condenser',
      'drechsel_gas_wash_bottle',
      'kipp_gas_generator',
      'crystallizer_dish',
      'glass_desiccator',
      'glass_water_trough',
      'reagent_bottle_clear',
      'reagent_bottle_amber',
      'pycnometer_glass',
      'weighing_bottle_glass',
      'lab_glass_thermometer',
      'side_arm_test_tube',
      'pasteur_pipette_glass',
      'thistle_safety_funnel',
      'bent_glass_delivery_tubes',
      'glass_alcohol_lamp',
      'porcelain_evaporating_dish',
      'porcelain_mortar_pestle',
      'microscope_slides_covers',
    ];
    const catalogIds = new Set(GLASSWARE_CATALOG_DATA.map(item => item.id));
    for (const id of formerlyExtraIds) {
      assert.ok(catalogIds.has(id), `Expected promoted model "${id}" inside GLASSWARE_CATALOG_DATA`);
    }
  });

  it('prefers specific glassware matches over generic names', () => {
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'حوجلة تقطير بذراع جانبي 250 ml').id,
      'distillation_flask_side_arm'
    );
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'حوجلة الترشيح بالشفط 500 ml').id,
      'buchner_vacuum_flask'
    );
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'قمع بوخنر خزفي Ø 90 mm').id,
      'buchner_funnel_porcelain'
    );
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'أنبوب اختبار بذراع جانبي 18×180 mm').id,
      'side_arm_test_tube'
    );
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'قارورة حفظ الكواشف عسلية 500 ml').id,
      'reagent_bottle_amber'
    );
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'جهاز سوكسليه للاستخلاص 250 ml').id,
      'soxhlet_extractor'
    );
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'عمود التقطير المجزأ فيغرو').id,
      'vigreux_column'
    );
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'قارورة غسيل ورش بالماء المقطر بيسيت').id,
      'wash_bottle_ldpe'
    );
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'أنبوب على شكل حرف U للتحليل الكهربائي').id,
      'u_tube_electrolysis'
    );
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'محقنة غازية زجاجية مدرجة 100 ml').id,
      'gas_syringe_glass'
    );
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'قمع إضافة وتنقيط متوازن الضغط').id,
      'dropping_addition_funnel'
    );
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'كأس غير مرقم 300 سل verre à pied non gradué').id,
      'footed_glass'
    );
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'قضبان زجاجية مفرغة baguette verre creux').id,
      'hollow_glass_tube'
    );
    assert.equal(
      matchGlasswareCatalogFromList(GLASSWARE_CATALOG_DATA, 'فرشاة تنظيف 250 مل brosse').id,
      'glassware_cleaning_brush'
    );
  });

  it('assigns distinct dedicated studio image keys for reagent clear, vacuum flask, allihn, bell jar, side-arm tube, and footed glass', () => {
    const byId = new Map(GLASSWARE_CATALOG_DATA.map(item => [item.id, item]));
    assert.equal(byId.get('reagent_bottle_clear')?.imageKey, 'reagent_bottle_clear');
    assert.equal(byId.get('reagent_bottle_amber')?.imageKey, 'reagent_bottle');
    assert.equal(byId.get('buchner_vacuum_flask')?.imageKey, 'buchner_vacuum_flask');
    assert.equal(byId.get('allihn_condenser')?.imageKey, 'allihn_condenser');
    assert.equal(byId.get('vacuum_bell_jar')?.imageKey, 'vacuum_bell_jar');
    assert.equal(byId.get('side_arm_test_tube')?.imageKey, 'side_arm_test_tube');
    assert.equal(byId.get('footed_glass')?.imageKey, 'footed_glass');
  });
});
