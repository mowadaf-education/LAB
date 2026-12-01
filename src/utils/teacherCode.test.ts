import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeTeacherCode } from './teacherCode';

describe('normalizeTeacherCode', () => {
  it('trims whitespace, uppercases letters, and strips unsafe punctuation', () => {
    assert.equal(normalizeTeacherCode('  prof-2026/ab  '), 'PROF-2026AB');
    assert.equal(normalizeTeacherCode('dz_lab.01'), 'DZ_LAB.01');
  });

  it('handles null, undefined, and non-alphanumeric inputs safely', () => {
    assert.equal(normalizeTeacherCode(null), '');
    assert.equal(normalizeTeacherCode(undefined), '');
    assert.equal(normalizeTeacherCode('   '), '');
    assert.equal(normalizeTeacherCode('../../etc/passwd'), '....ETCPASSWD');
  });
});
