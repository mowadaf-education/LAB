import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GLASSWARE_CATALOG_DATA,
  GlasswareCatalogTemplate,
} from '../data/glasswareCatalogData.ts';
import {
  aiIdentificationToCatalogTemplate,
  extractCapacitiesFromText,
  findMissingCatalogModelsFromInventory,
  findMissingStockTemplates,
  findStrongCatalogMatch,
  mergeGlasswareCatalog,
  normalizeGlasswareKey,
  stripCapacityFromName,
} from './glasswareModelsUtils.ts';

const MOCK_BASE_CATALOG: GlasswareCatalogTemplate[] = GLASSWARE_CATALOG_DATA.map(item => ({
  ...item,
  image: `/mock/${item.imageKey}.jpg`,
}));

const mockResolveImg = (key?: string) => `/mock/${key || 'beaker'}.jpg`;

describe('glasswareModelsUtils', () => {
  it('strips capacity labels cleanly and extracts unique capacities', () => {
    assert.equal(stripCapacityFromName('حوجلة بثلاث أعناق 250 ml'), 'حوجلة بثلاث أعناق');
    assert.equal(stripCapacityFromName('Ballon tricol (500 ml)'), 'Ballon tricol');
    assert.deepEqual(
      extractCapacitiesFromText('حوجلة بثلاث أعناق 250 ml / Ø 90 mm'),
      ['250 ml', 'Ø 90 mm']
    );
    assert.equal(
      normalizeGlasswareKey('حوجلة بثلاث أعناق 250 ml'),
      normalizeGlasswareKey('حوجلة بثلاث أعناق 500 ml')
    );
  });

  it('does not falsely bind unlisted glassware to beaker fallback', () => {
    const unknown = findStrongCatalogMatch(
      MOCK_BASE_CATALOG,
      'حوجلة كروية ثلاثية الأعناق 500 ml',
      'Ballon tricol en verre borosilicaté 500 ml',
      'حوجلة ثلاثية الأعناق'
    );
    assert.equal(unknown, null);

    const known = findStrongCatalogMatch(
      MOCK_BASE_CATALOG,
      'سحاحة مدرجة بحنفية 25 ml',
      'Burette graduée de Mohr',
      'سحاحة'
    );
    assert.ok(known);
    assert.equal(known.template.id, 'burette_mohr');
  });

  it('auto-detects missing models from stock and equipment and groups capacities', () => {
    const discovered = findMissingCatalogModelsFromInventory(
      MOCK_BASE_CATALOG,
      [
        {
          id: 's1',
          nameAr: 'حوجلة ثلاثية الأعناق 250 ml',
          designationFr: 'Ballon tricol à col rodé 250 ml',
          type: 'حوجلة تقطير',
          quantity: 3,
        },
        {
          id: 's2',
          nameAr: 'حوجلة ثلاثية الأعناق 500 ml',
          designationFr: 'Ballon tricol à col rodé 500 ml',
          type: 'حوجلة تقطير',
          quantity: 2,
        },
        {
          id: 's3',
          nameAr: 'بيشر مدرج بيريكس 250 ml',
          designationFr: 'Bécher gradué',
          type: 'بيشر',
          quantity: 10,
        },
      ],
      [
        {
          id: 'eq1',
          name: 'Réfrigérant de Graham en spirale',
          smartNameAr: 'مبرد حلزوني غراهام للتكثيف',
          type: 'glassware',
          totalQuantity: 4,
        },
        {
          id: 'eq2',
          name: 'Oscilloscope numérique',
          type: 'tech',
          totalQuantity: 2,
        },
      ],
      mockResolveImg
    );

    assert.equal(discovered.length, 2);
    const tricol = discovered.find(d => d.nameAr.includes('ثلاثية الأعناق'));
    assert.ok(tricol);
    assert.deepEqual(tricol.capacities, ['250 ml', '500 ml']);
    assert.equal(tricol.isAutoDetected, true);
    assert.equal(tricol.category, 'distillation_separation');

    const graham = discovered.find(d => d.nameAr.includes('غراهام'));
    assert.ok(graham);
    assert.equal(graham.image, '/mock/liebig_condenser.jpg');
  });

  it('merges custom AI models, official catalog, and auto-detected models cleanly', () => {
    const customModel = aiIdentificationToCatalogTemplate(
      {
        nameAr: 'أنبوب تيل للرطوبة 100 ml',
        designationFr: 'Tube de Thiele pour point de fusion',
        type: 'أنبوب قياس الانصهار',
        category: 'heating_mixing',
        material: 'زجاج البوروسيليكات 3.3',
        capacities: ['100 ml', '150 ml'],
        defaultCapacity: '100 ml',
        precisionClass: 'قياس درجة الانصهار',
        thermalResistance: 'مقاوم للتسخين المباشر بالزيت',
        primaryUses: 'تعيين نقطة انصهار المركبات العضوية الصلبة.',
        careAndSafety: 'يُملأ بزيت السيليكون دون تجاوز الذراع العلوي.',
        defaultUnit: 'قطعة',
        defaultLocation: 'خزانة التسخين — الرف A3',
        suggestedQuantity: 3,
        keywords: ['تيل', 'Thiele', 'انصهار'],
        imageKey: 'u_tube_electrolysis',
      },
      '/mock/custom_thiele.png',
      MOCK_BASE_CATALOG
    );

    const merged = mergeGlasswareCatalog(
      MOCK_BASE_CATALOG,
      [customModel],
      [{ nameAr: 'حوجلة مصفرة بذراع مزدوج', type: 'حوجلة', quantity: 2 }],
      [],
      mockResolveImg
    );

    assert.equal(merged.length, MOCK_BASE_CATALOG.length + 2);
    assert.equal(merged[0].id, customModel.id);
    assert.equal(merged[0].image, '/mock/custom_thiele.png');
    assert.ok(merged.some(m => m.nameAr.includes('بذراع مزدوج') && m.isAutoDetected));
  });

  it('identifies templates missing from active stock across merged catalog', () => {
    const missing = findMissingStockTemplates(MOCK_BASE_CATALOG, [
      { nameAr: 'بيشر مدرج بيريكس 250 ml' },
      { nameAr: 'حوجلة مخروطية (إرلنماير) 250 ml' },
    ]);
    assert.equal(missing.length, MOCK_BASE_CATALOG.length - 2);
  });
});
