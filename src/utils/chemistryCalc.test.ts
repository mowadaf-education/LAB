import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateMolarMass, findDuplicateChemicalIds } from './chemistryCalc';

describe('calculateMolarMass', () => {
  it('calculates simple binary compounds accurately', () => {
    assert.equal(calculateMolarMass('H2O'), 18.02);
    assert.equal(calculateMolarMass('NaCl'), 58.44);
    assert.equal(calculateMolarMass('CO2'), 44.01);
  });

  it('handles nested parentheses and Unicode subscript digits', () => {
    assert.equal(calculateMolarMass('Ca(OH)2'), 74.09);
    assert.equal(calculateMolarMass('H₂SO₄'), 98.07);
    assert.equal(calculateMolarMass('Al2(SO4)3'), 342.13);
  });

  it('handles crystalline hydrates with dot or middle-dot separators', () => {
    assert.equal(calculateMolarMass('CuSO4·5H2O'), 249.68);
    assert.equal(calculateMolarMass('FeSO4.7H2O'), 278.01);
  });

  it('returns null for empty or invalid formulas', () => {
    assert.equal(calculateMolarMass(''), null);
    assert.equal(calculateMolarMass('   '), null);
    assert.equal(calculateMolarMass('Zz2O'), null);
    assert.equal(calculateMolarMass('Ca(OH'), null);
    assert.equal(calculateMolarMass('Ca)OH('), null);
  });
});

describe('findDuplicateChemicalIds', () => {
  it('detects duplicates across CAS number, English name, and Arabic name', () => {
    const ids = findDuplicateChemicalIds([
      { id: '1', nameAr: 'حمض كلور الماء', nameEn: 'Hydrochloric Acid', casNumber: '7647-01-0' },
      { id: '2', nameAr: 'كلور الماء المركز', nameEn: 'HCl', casNumber: '7647-01-0' },
      { id: '3', nameAr: 'هيدروكسيد الصوديوم', nameEn: 'Sodium Hydroxide', casNumber: '1310-73-2' },
      { id: '4', nameAr: 'الصود الكاوي', nameEn: 'sodium  hydroxide ', casNumber: '' },
      { id: '5', nameAr: 'كبريتات النحاس', nameEn: 'Copper Sulfate', casNumber: '7758-98-7' },
      { id: '6', nameAr: 'كبريتات  النحاس', nameEn: 'CuSO4', casNumber: '' },
      { id: '7', nameAr: 'ماء مقطر', nameEn: 'Distilled Water', casNumber: '7732-18-5' },
    ]);

    assert.equal(ids.has('1'), true);
    assert.equal(ids.has('2'), true);
    assert.equal(ids.has('3'), true);
    assert.equal(ids.has('4'), true);
    assert.equal(ids.has('5'), true);
    assert.equal(ids.has('6'), true);
    assert.equal(ids.has('7'), false);
  });
});
