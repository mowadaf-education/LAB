import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateCurriculumReadiness,
  extractRulesForText,
  normalizeArabicSearchText,
} from './curriculumReadiness';

describe('curriculumReadiness', () => {
  it('normalizes Arabic diacritics and letter variants consistently', () => {
    assert.equal(normalizeArabicSearchText('أَنْبُوبِ اخْتِبَارٍ'), 'انبوب اختبار');
    assert.equal(normalizeArabicSearchText('معايرةً'), 'معايره');
  });

  it('extracts chemical, glassware, and equipment requirements from bilingual lesson text', () => {
    const rules = extractRulesForText('المعايرة اللونية لحمض HCl بواسطة هيدروكسيد الصوديوم NaOH باستعمال سحاحة وبيشر');
    const keys = rules.map((r) => r.key);
    assert.ok(keys.includes('chem_hcl'));
    assert.ok(keys.includes('chem_naoh'));
    assert.ok(keys.includes('glass_burette'));
    assert.ok(keys.includes('glass_beaker'));
  });

  it('scores 0% or low readiness when inventory is empty and aggregates impacted lessons', () => {
    const forecast = evaluateCurriculumReadiness({
      chemicals: [],
      equipment: [],
      glassware: [],
      todayIso: '2026-12-12',
    });

    assert.equal(forecast.byLevel.length, 3);
    assert.ok(forecast.totalLessons > 0);
    assert.ok(forecast.missingSupplies.length > 5);
    assert.ok(forecast.curriculumReadinessPercent < 20);
  });

  it('marks expired chemicals and broken equipment as non-ready and satisfies valid stock', () => {
    const forecast = evaluateCurriculumReadiness({
      chemicals: [
        { id: 'c1', nameAr: 'حمض كلور الماء', formula: 'HCl', quantity: 5, expiryDate: '2028-01-01' },
        { id: 'c2', nameAr: 'هيدروكسيد الصوديوم', formula: 'NaOH', quantity: 2, expiryDate: '2024-01-01' },
      ],
      equipment: [
        { id: 'e1', name: 'مجهر ضوئي', status: 'available', availableQuantity: 6 },
        { id: 'e2', name: 'فولطمتر رقمي', status: 'broken', availableQuantity: 2 },
      ],
      glassware: [
        { id: 'g1', nameAr: 'سحاحة مدرجة', status: 'جيدة', quantity: 4 },
        { id: 'g2', nameAr: 'بيشر 100 مل', status: 'مكسورة', quantity: 5 },
      ],
      todayIso: '2026-12-12',
    });

    const naoh = forecast.missingSupplies.find((m) => m.key === 'chem_naoh');
    assert.ok(naoh, 'Expired NaOH should be flagged in missing supplies');
    assert.match(naoh.reason, /منتهي الصلاحية/);

    const voltmeter = forecast.missingSupplies.find((m) => m.key === 'equip_voltmeter');
    assert.ok(voltmeter, 'Broken voltmeter should be flagged as missing/unusable');

    const microscope = forecast.missingSupplies.find((m) => m.key === 'equip_microscope');
    assert.equal(microscope, undefined, 'Working microscope should be satisfied');

    const hcl = forecast.missingSupplies.find((m) => m.key === 'chem_hcl');
    assert.equal(hcl, undefined, 'Non-expired HCl with stock should be satisfied');
  });
});
