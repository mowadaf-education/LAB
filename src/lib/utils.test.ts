import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_FALLBACK_LAB_RANK,
  formatOfficialRankTitle,
  getCurrentAcademicYear,
  getCurrentFiscalYear,
  isDefaultFallbackLabRank,
  isGenericLabRolePlaceholder,
  normalizeLabSignersList,
  replaceDefaultAndLegacyLabRanks,
  replaceLegacyLabRolePlaceholders,
  resolveActiveAcademicYear,
  resolveActiveFiscalYear,
  resolveActiveLabRank,
  resolveProfileLabRank,
} from './utils';

test('formatOfficialRankTitle normalizes laboratory corps ranks accurately', () => {
  assert.equal(formatOfficialRankTitle('ملحق رئيس بالمخابر'), 'الملحق الرئيس بالمخابر');
  assert.equal(formatOfficialRankTitle('ملحق رئيسي بالمخابر'), 'الملحق الرئيس بالمخابر');
  assert.equal(formatOfficialRankTitle('ملحق بالمخابر (في طريق الزوال)'), 'الملحق بالمخابر');
  assert.equal(formatOfficialRankTitle('ملحق مشرف بالمخابر'), 'الملحق المشرف بالمخابر');
  assert.equal(formatOfficialRankTitle('عون تقني للمخابر (في طريق الزوال)'), 'العون التقني للمخابر');
  assert.equal(formatOfficialRankTitle('معاون تقني للمخابر'), 'المعاون التقني للمخابر');
  assert.equal(formatOfficialRankTitle(''), DEFAULT_FALLBACK_RANK_CHECK());
});

function DEFAULT_FALLBACK_RANK_CHECK() {
  return DEFAULT_FALLBACK_LAB_RANK;
}

test('isGenericLabRolePlaceholder flags all legacy generic role strings and accepts real ranks', () => {
  const genericLabels = [
    'مسؤول / ملحق',
    'مسؤول / ملحق المخبر',
    'المسؤول / ملحق',
    'المسؤول / ملحق المخبر',
    'مسؤول المخبر',
    'مسؤول المخبر الرئيسي',
    'مسؤول المخبر (الملحق بالمخبر)',
    'المسؤول عن المخبر',
    'مسير المخبر',
    'مدير المؤسسة',
    '',
  ];

  for (const label of genericLabels) {
    assert.equal(isGenericLabRolePlaceholder(label), true, `Expected placeholder true for "${label}"`);
  }

  assert.equal(isGenericLabRolePlaceholder('ملحق رئيس بالمخابر'), false);
  assert.equal(isGenericLabRolePlaceholder('ملحق مشرف بالمخابر'), false);
  assert.equal(isGenericLabRolePlaceholder('عون تقني للمخابر'), false);
});

test('resolveActiveLabRank picks configured rank over placeholders and default fallback rank', () => {
  assert.equal(
    resolveActiveLabRank('المسؤول عن المخبر', 'ملحق مشرف بالمخابر'),
    'الملحق المشرف بالمخابر'
  );
  assert.equal(
    resolveActiveLabRank(DEFAULT_FALLBACK_LAB_RANK, 'ملحق مشرف بالمخابر'),
    'الملحق المشرف بالمخابر'
  );
  assert.equal(
    resolveActiveLabRank('مسؤول المخبر', 'مدير ثانوية', 'ملحق بالمخابر'),
    'الملحق بالمخابر'
  );
  assert.equal(
    resolveActiveLabRank('مسؤول / ملحق', 'مسير المخبر', null, undefined),
    DEFAULT_FALLBACK_LAB_RANK
  );
  assert.equal(isDefaultFallbackLabRank('الملحق الرئيس بالمخابر'), true);
  assert.equal(isDefaultFallbackLabRank('الملحق الرئيسي بالمخابر'), true);
  assert.equal(isDefaultFallbackLabRank('ملحق مشرف بالمخابر'), false);
});

test('replaceLegacyLabRolePlaceholders upgrades legacy document text without touching unrelated financial titles', () => {
  const sample = 'ملاحظات مسير المخبر وتأشيرة المسؤول عن المخبر بحضور المقتصد / المسير المالي';
  const replaced = replaceLegacyLabRolePlaceholders(sample, 'ملحق مشرف بالمخابر');
  assert.equal(
    replaced,
    'ملاحظات الملحق المشرف بالمخابر وتأشيرة الملحق المشرف بالمخابر بحضور المقتصد / المسير المالي'
  );
});

test('replaceDefaultAndLegacyLabRanks and normalizeLabSignersList rewrite default rank in signature bars to Settings rank', () => {
  const signers = ['الملحق الرئيس بالمخابر', 'الناظر', 'مدير المؤسسة'];
  assert.deepEqual(normalizeLabSignersList(signers, 'عون تقني للمخابر'), [
    'العون التقني للمخابر',
    'الناظر',
    'مدير المؤسسة',
  ]);

  const docText = 'صاحب الختم / الملحق الرئيس بالمخابر (أحمد بن علي) — مسير المخبر';
  assert.equal(
    replaceDefaultAndLegacyLabRanks(docText, 'ملحق بالمخابر'),
    'صاحب الختم / الملحق بالمخابر (أحمد بن علي) — الملحق بالمخابر'
  );
});

test('getCurrentAcademicYear follows Algerian September start rule accurately', () => {
  assert.equal(getCurrentAcademicYear(new Date(2026, 7, 31)), '2025/2026'); // Aug 31, 2026
  assert.equal(getCurrentAcademicYear(new Date(2026, 8, 1)), '2026/2027');  // Sep 1, 2026
  assert.equal(getCurrentAcademicYear(new Date(2026, 10, 29)), '2026/2027'); // Nov 29, 2026
  assert.equal(getCurrentAcademicYear(new Date(2027, 0, 1)), '2026/2027');  // Jan 1, 2027
  assert.equal(getCurrentAcademicYear(new Date(2027, 7, 31)), '2026/2027'); // Aug 31, 2027
  assert.equal(getCurrentAcademicYear(new Date(2027, 8, 1)), '2027/2028');  // Sep 1, 2027
  assert.equal(getCurrentAcademicYear(new Date(2026, 8, 1), true), '2026 / 2027');
});

test('getCurrentFiscalYear follows January 1 calendar year rule accurately', () => {
  assert.equal(getCurrentFiscalYear(new Date(2026, 0, 1)), '2026');   // Jan 1, 2026
  assert.equal(getCurrentFiscalYear(new Date(2026, 10, 29)), '2026'); // Nov 29, 2026
  assert.equal(getCurrentFiscalYear(new Date(2026, 11, 31)), '2026'); // Dec 31, 2026
  assert.equal(getCurrentFiscalYear(new Date(2027, 0, 1)), '2027');   // Jan 1, 2027
});

test('resolveActiveAcademicYear and resolveActiveFiscalYear default to automatic mode unless manual is set', () => {
  const nov2026 = new Date(2026, 10, 29);
  assert.equal(resolveActiveAcademicYear('2024/2025', 'auto', nov2026), '2026/2027');
  assert.equal(resolveActiveAcademicYear('2024/2025', null, nov2026), '2026/2027');
  assert.equal(resolveActiveAcademicYear('2024/2025', 'manual', nov2026), '2024/2025');
  assert.equal(resolveActiveFiscalYear('2025', 'auto', nov2026), '2026');
  assert.equal(resolveActiveFiscalYear('2025', 'manual', nov2026), '2025');
});

test('resolveProfileLabRank honors explicit profile lab rank including رئيس/رئيسي over stale print settings', () => {
  assert.equal(
    resolveProfileLabRank('ملحق رئيسي بالمخابر', 'الملحق المشرف بالمخابر'),
    'الملحق الرئيس بالمخابر'
  );
  assert.equal(
    resolveProfileLabRank('ملحق مشرف بالمخابر', 'الملحق الرئيس بالمخابر'),
    'الملحق المشرف بالمخابر'
  );
  assert.equal(
    resolveProfileLabRank('عون تقني للمخابر (في طريق الزوال)', 'الملحق المشرف بالمخابر'),
    'العون التقني للمخابر'
  );
  // Non-lab profile ranks and generic placeholders should fall through to valid lab fallback
  assert.equal(
    resolveProfileLabRank(['مدير ثانوية', 'ملحق مشرف بالمخابر'], 'الملحق الرئيس بالمخابر'),
    'الملحق المشرف بالمخابر'
  );
  assert.equal(
    resolveProfileLabRank(['ناظر في التعليم الثانوي', 'أستاذ التعليم الثانوي', 'ملحق بالمخابر'], 'الملحق المشرف بالمخابر'),
    'الملحق بالمخابر'
  );
});
