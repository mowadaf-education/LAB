import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPhoneAliasId,
  buildUsernameAliasId,
  formatNormalizedPhoneE164,
  normalizePhoneNumber,
  normalizeUsername,
  parseLoginIdentifier,
  validatePhoneNumber,
  validateUsername,
} from './authIdentifier';

test('normalizePhoneNumber unifies Algerian local, spaced, 00213, +213, and +2130 formats', () => {
  const variants = [
    '+213 555 12 34 56',
    '+213555123456',
    '00213 555-12-34-56',
    '0555 12 34 56',
    '0555123456',
    '555 12 34 56',
    '+213 0555 12 34 56',
    '٠٥٥٥١٢٣٤٥٦',
  ];

  for (const variant of variants) {
    assert.equal(normalizePhoneNumber(variant), '213555123456', `Failed for variant: ${variant}`);
    assert.equal(formatNormalizedPhoneE164(variant), '+213555123456');
    assert.equal(buildPhoneAliasId(variant), 'p_213555123456');
  }
});

test('normalizePhoneNumber preserves landline and international formats accurately', () => {
  assert.equal(normalizePhoneNumber('021 55 44 33'), '21321554433');
  assert.equal(normalizePhoneNumber('+213 21 55 44 33'), '21321554433');
  assert.equal(normalizePhoneNumber('+33 6 12 34 56 78'), '33612345678');
});

test('validatePhoneNumber rejects incomplete or alphabetic inputs with clear Arabic errors', () => {
  assert.equal(validatePhoneNumber('').valid, true);
  assert.equal(validatePhoneNumber('0555').valid, false);
  assert.equal(validatePhoneNumber('0555abc123').valid, false);
  assert.equal(validatePhoneNumber('0555123456').valid, true);
});

test('normalizeUsername and validateUsername trim, lowercase, and reject spaces/@', () => {
  assert.equal(normalizeUsername('  Ahmed.Lab_16  '), 'ahmed.lab_16');
  assert.equal(buildUsernameAliasId('  Ahmed.Lab_16 '), 'u_ahmed.lab_16');

  assert.equal(validateUsername('ab').valid, false);
  assert.equal(validateUsername('bad user').valid, false);
  assert.equal(validateUsername('user@domain').valid, false);
  assert.equal(validateUsername('lab_manager.16').valid, true);
});

test('parseLoginIdentifier classifies email, phone number, and username accurately', () => {
  const emailRes = parseLoginIdentifier('  User@Education.DZ ');
  assert.equal(emailRes.kind, 'email');
  assert.equal(emailRes.valid, true);
  assert.equal(emailRes.normalized, 'user@education.dz');
  assert.equal(emailRes.aliasId, null);

  const phoneLocal = parseLoginIdentifier(' 0555 12 34 56 ');
  assert.equal(phoneLocal.kind, 'phone');
  assert.equal(phoneLocal.valid, true);
  assert.equal(phoneLocal.normalized, '+213555123456');
  assert.equal(phoneLocal.aliasId, 'p_213555123456');

  const phoneIntl = parseLoginIdentifier('+213 555-12-34-56');
  assert.equal(phoneIntl.kind, 'phone');
  assert.equal(phoneIntl.aliasId, phoneLocal.aliasId);

  const usernameRes = parseLoginIdentifier('  Officer.Lab ');
  assert.equal(usernameRes.kind, 'username');
  assert.equal(usernameRes.valid, true);
  assert.equal(usernameRes.normalized, 'officer.lab');
  assert.equal(usernameRes.aliasId, 'u_officer.lab');

  const emptyRes = parseLoginIdentifier('   ');
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.error);
});
