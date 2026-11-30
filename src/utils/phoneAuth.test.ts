import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPhoneForDisplay,
  getPhoneAuthErrorInfo,
  isCompleteOtpCode,
  prepareSmsPhoneE164,
  sanitizeOtpCode,
} from './phoneAuth';

test('prepareSmsPhoneE164 normalizes local Algerian numbers and Arabic digits into strict E.164', () => {
  const localMobile = prepareSmsPhoneE164('0555 12 34 56');
  assert.equal(localMobile.valid, true);
  assert.equal(localMobile.e164, '+213555123456');
  assert.equal(localMobile.formattedDisplay, '+213 555 12 34 56');

  const arabicDigits = prepareSmsPhoneE164('٠٦٦١٢٣٤٥٦٧');
  assert.equal(arabicDigits.valid, true);
  assert.equal(arabicDigits.e164, '+213661234567');

  const intlWithZero = prepareSmsPhoneE164('00213770112233');
  assert.equal(intlWithZero.valid, true);
  assert.equal(intlWithZero.e164, '+213770112233');

  const foreignIntl = prepareSmsPhoneE164('+33 6 12 34 56 78');
  assert.equal(foreignIntl.valid, true);
  assert.equal(foreignIntl.e164, '+33612345678');
});

test('prepareSmsPhoneE164 rejects empty, alphabetic, or incomplete phone numbers', () => {
  assert.equal(prepareSmsPhoneE164('').valid, false);
  assert.equal(prepareSmsPhoneE164('0555abc').valid, false);
  assert.equal(prepareSmsPhoneE164('055512').valid, false);
});

test('sanitizeOtpCode and isCompleteOtpCode normalize Arabic digits and enforce 6 digits', () => {
  assert.equal(sanitizeOtpCode('١٢-٣٤ ٥٦'), '123456');
  assert.equal(sanitizeOtpCode('987654321'), '987654');
  assert.equal(isCompleteOtpCode('١٢٣٤٥٦'), true);
  assert.equal(isCompleteOtpCode('12345'), false);
});

test('formatPhoneForDisplay formats Algerian landline and mobile numbers cleanly', () => {
  assert.equal(formatPhoneForDisplay('+21321456789'), '+213 21 45 67 89');
  assert.equal(formatPhoneForDisplay('+213770998877'), '+213 770 99 88 77');
});

test('getPhoneAuthErrorInfo surfaces actionable Firebase Phone Auth flags and Arabic messages', () => {
  const notEnabled = getPhoneAuthErrorInfo({ code: 'auth/operation-not-allowed' });
  assert.equal(notEnabled.needsProviderEnable, true);
  assert.equal(notEnabled.needsDomainAllowlist, false);

  const badDomain = getPhoneAuthErrorInfo(
    { code: 'auth/unauthorized-domain' },
    { currentHost: 'localhost' }
  );
  assert.equal(badDomain.needsDomainAllowlist, true);
  assert.ok(badDomain.message.includes('localhost'));

  const badCode = getPhoneAuthErrorInfo({ code: 'auth/invalid-verification-code' });
  assert.equal(badCode.needsProviderEnable, false);
  assert.equal(badCode.needsDomainAllowlist, false);
  assert.ok(badCode.message.includes('رمز التحقق'));

  const internalErr = getPhoneAuthErrorInfo(new Error('Firebase: Error (auth/internal-error).'));
  assert.equal(internalErr.code, 'auth/internal-error');
  assert.ok(internalErr.message.includes('reCAPTCHA'));

  const appCheckErr = getPhoneAuthErrorInfo(
    { code: 'auth/firebase-app-check-token-is-invalid.' },
    { currentHost: 'ais-dev.run.app' }
  );
  assert.equal(appCheckErr.code, 'auth/firebase-app-check-token-is-invalid');
  assert.equal(appCheckErr.needsAppCheckSetup, true);
  assert.ok(appCheckErr.message.includes('Firebase App Check'));
  assert.ok(appCheckErr.message.includes('ais-dev.run.app'));
});
