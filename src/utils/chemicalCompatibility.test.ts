import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { classifyChemicalFamily, analyzeChemicalCompatibilityOffline } from './chemicalCompatibility';

describe('classifyChemicalFamily', () => {
  it('classifies acids, bases, oxidizers, flammables, water-reactive, and neutral salts', () => {
    assert.equal(classifyChemicalFamily({ formula: 'H2SO4', nameAr: 'حمض الكبريت' }), 'acid');
    assert.equal(classifyChemicalFamily({ formula: 'NaOH', nameAr: 'هيدروكسيد الصوديوم' }), 'base');
    assert.equal(classifyChemicalFamily({ formula: 'KMnO4', nameAr: 'برمنغنات البوتاسيوم' }), 'oxidizer');
    assert.equal(classifyChemicalFamily({ formula: 'C2H5OH', nameEn: 'Ethanol' }), 'flammable');
    assert.equal(classifyChemicalFamily({ formula: 'Na', nameAr: 'صوديوم فلزي' }), 'water_reactive');
    assert.equal(classifyChemicalFamily({ formula: 'NaCl', nameAr: 'كلوريد الصوديوم' }), 'neutral_salt');
  });
});

describe('analyzeChemicalCompatibilityOffline', () => {
  it('flags acid + base co-location as a high hazard with shelf move recommendation', () => {
    const audit = analyzeChemicalCompatibilityOffline([
      { id: 'c1', nameAr: 'حمض كلور الماء', formula: 'HCl', shelf: 'الخزانة A1' },
      { id: 'c2', nameAr: 'هيدروكسيد الصوديوم', formula: 'NaOH', shelf: 'الخزانة A1' },
    ]);

    assert.equal(audit.hazards.length, 1);
    assert.equal(audit.hazards[0].severity, 'high');
    assert.equal(audit.hazards[0].location, 'الخزانة A1');
    assert.ok(audit.score < 90);
    assert.equal(audit.moves.length, 1);
    assert.ok(['خزانة الأحماض (الرف الأبيض A1)', 'خزانة القواعد (الرف الأزرق B1)'].includes(audit.moves[0].recommendedShelf));
  });

  it('flags oxidizer + flammable co-location as high hazard', () => {
    const audit = analyzeChemicalCompatibilityOffline([
      { id: 'c1', nameEn: 'Potassium Permanganate', formula: 'KMnO4', shelf: 'الرف 2' },
      { id: 'c2', nameEn: 'Acetone', formula: 'C3H6O', ghs: ['GHS02'], shelf: 'الرف 2' },
    ]);

    assert.equal(audit.hazards.length, 1);
    assert.equal(audit.hazards[0].severity, 'high');
  });

  it('scores properly segregated chemicals as grade A with zero hazards', () => {
    const audit = analyzeChemicalCompatibilityOffline([
      { id: 'c1', nameAr: 'حمض كلور الماء', formula: 'HCl', shelf: 'خزانة الأحماض A1' },
      { id: 'c2', nameAr: 'هيدروكسيد الصوديوم', formula: 'NaOH', shelf: 'خزانة القواعد B1' },
      { id: 'c3', nameAr: 'كلوريد الصوديوم', formula: 'NaCl', shelf: 'رف الأملاح G1' },
    ]);

    assert.equal(audit.hazards.length, 0);
    assert.equal(audit.moves.length, 0);
    assert.equal(audit.score, 100);
    assert.equal(audit.overallSafetyGrade, 'A');
  });
});
