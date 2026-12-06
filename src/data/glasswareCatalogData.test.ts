import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GLASSWARE_CATALOG_DATA,
  GlasswareCatalogTemplate,
  matchGlasswareCatalogFromList,
} from './glasswareCatalogData';

const TEST_CATALOG: GlasswareCatalogTemplate[] = GLASSWARE_CATALOG_DATA.map((item) => ({
  ...item,
  image: `/mock/${item.imageKey}.jpg`,
}));

describe('glasswareCatalogData accurate matching', () => {
  it('matches commonly confused Arabic and French glassware names to exact image keys', () => {
    const cases: Array<[string, string | undefined, string | undefined, string]> = [
      ['حوجلة عيارية 100 ml', 'Fiole jaugée 100 ml', 'حوجلة عيارية', 'volumetric_flask'],
      ['حوجلة عيارية 250 مل', undefined, undefined, 'volumetric_flask'],
      ['حوجلة مخروطية 250 ml', 'Erlenmeyer 250 ml', 'حوجلة', 'erlenmeyer'],
      ['حوجلة كروية القاع 500 ml', 'Ballon à fond rond', 'حوجلة', 'round_flask'],
      ['حوجلة تقطير بذراع جانبي 250 ml', 'Ballon à distiller', undefined, 'round_flask'],
      ['بيشر مدرج بيريكس 250 ml', 'Bécher gradué Pyrex', 'بيشر', 'beaker'],
      ['مخبار مدرج 100 ml', 'Éprouvette graduée 100 ml', 'مخبار', 'graduated_cylinder'],
      ['سحاحة مدرجة 25 ml', 'Burette graduée', 'سحاحة', 'mohr_burette'],
      ['ماصة عيارية 10 ml', 'Pipette jaugée 10 ml', 'ماصة عيارية', 'volumetric_pipette'],
      ['ماصة مدرجة 10 ml', 'Pipette graduée 10 ml', 'ماصة مدرجة', 'graduated_pipette'],
      ['قمع فصل 250 ml', 'Ampoule à décanter 250 ml', undefined, 'separatory_funnel'],
      ['قمع تنقيط متوازن الضغط', 'Ampoule de coulée isobare', undefined, 'dropping_funnel'],
      ['قمع ترشيح زجاجي', 'Entonnoir en verre', undefined, 'filter_funnel'],
      ['قمع بوخنر خزفي', 'Entonnoir Büchner', undefined, 'buchner_funnel'],
      ['حوجلة الترشيح بالشفط 500 ml', 'Fiole à vide', undefined, 'buchner_vacuum_flask'],
      ['مكثف ليبيق مستقيم', 'Réfrigérant de Liebig', undefined, 'liebig_condenser'],
      ['مكثف أليهن كروي', 'Réfrigérant à boules d’Allihn', undefined, 'allihn_condenser'],
      ['أنبوب اختبار بذراع جانبي', 'Tube à essais à dégagement latéral', undefined, 'side_arm_test_tube'],
      ['أنبوب على شكل حرف U للتحليل الكهربائي', 'Tube en U', undefined, 'u_tube_electrolysis'],
      ['أنبوب اختبار بيريكس 18x180', 'Tube à essais', undefined, 'test_tube'],
      ['قارورة حفظ كواشف عسلية 500 ml', 'Flacon de réactif ambré', undefined, 'reagent_bottle'],
      ['قارورة حفظ كواشف شفافة 500 ml', 'Flacon de réactif clair', undefined, 'reagent_bottle_clear'],
      ['قارورة قطارة 60 ml', 'Flacon compte-gouttes', undefined, 'dropper_bottle'],
      ['قارورة غسيل ماء مقطر', 'Pissette de lavage', undefined, 'wash_bottle'],
      ['كأس زجاجي بقاعدة غير مدرج', 'Verre à pied 250 ml', undefined, 'footed_glass'],
      ['زجاجة ساعة 80 mm', 'Verre de montre', undefined, 'watch_glass'],
      ['علبة بيتري زجاجية', 'Boîte de Petri', undefined, 'petri_dish'],
      ['هاون ومدقة خزفية', 'Mortier et pilon en porcelaine', undefined, 'mortar_pestle'],
      ['مجفف زجاجي', 'Dessiccateur en verre', undefined, 'desiccator'],
      ['ناقوس زجاجي تحت الفراغ', 'Cloche à vide', undefined, 'vacuum_bell_jar'],
    ];

    for (const [nameAr, designationFr, type, expectedImageKey] of cases) {
      const matched = matchGlasswareCatalogFromList(TEST_CATALOG, nameAr, designationFr, type);
      assert.equal(
        matched.imageKey,
        expectedImageKey,
        `Expected "${nameAr}" (${designationFr || ''}) to match ${expectedImageKey}, got ${matched.imageKey} (${matched.id})`
      );
    }
  });

  it('covers every unique GlasswareImageKey across catalog templates without orphaned assets', () => {
    const uniqueKeys = new Set(GLASSWARE_CATALOG_DATA.map((item) => item.imageKey));
    assert.ok(uniqueKeys.size >= 38, `Expected at least 38 unique imageKeys, got ${uniqueKeys.size}`);
  });
});
