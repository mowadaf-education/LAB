import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  awaitFraudDefenseSafely,
  extractAuthErrorCode,
  getFraudDefenseAuthErrorMessage,
  isFraudDefenseAuthError,
  resolveAppCheckSiteKey,
  resolveRecaptchaSiteKey,
} from './fraudDefense';

test('resolveRecaptchaSiteKey prefers non-empty envSiteKey over configSiteKey', () => {
  assert.equal(
    resolveRecaptchaSiteKey({
      envSiteKey: '6L_env_override_key',
      configSiteKey: '6LdwudcsAAAAACra1lweVV3XqMSXKVpjcgC45oq3',
    }),
    '6L_env_override_key'
  );
});

test('resolveRecaptchaSiteKey falls back to configSiteKey when envSiteKey is blank', () => {
  assert.equal(
    resolveRecaptchaSiteKey({
      envSiteKey: '   ',
      configSiteKey: '6LdwudcsAAAAACra1lweVV3XqMSXKVpjcgC45oq3',
    }),
    '6LdwudcsAAAAACra1lweVV3XqMSXKVpjcgC45oq3'
  );
});

test('resolveAppCheckSiteKey prefers VITE_FIREBASE_APP_CHECK_SITE_KEY and falls back to reCAPTCHA Enterprise site key', () => {
  assert.equal(
    resolveAppCheckSiteKey({
      envAppCheckSiteKey: '6L_dedicated_appcheck',
      envRecaptchaSiteKey: '6L_env_recaptcha',
      configSiteKey: '6LdwudcsAAAAACra1lweVV3XqMSXKVpjcgC45oq3',
    }),
    '6L_dedicated_appcheck'
  );

  assert.equal(
    resolveAppCheckSiteKey({
      envAppCheckSiteKey: '   ',
      envRecaptchaSiteKey: '6L_env_recaptcha',
      configSiteKey: '6LdwudcsAAAAACra1lweVV3XqMSXKVpjcgC45oq3',
    }),
    '6L_env_recaptcha'
  );

  assert.equal(
    resolveAppCheckSiteKey({
      envAppCheckSiteKey: undefined,
      envRecaptchaSiteKey: '',
      configSiteKey: '6LdwudcsAAAAACra1lweVV3XqMSXKVpjcgC45oq3',
    }),
    '6LdwudcsAAAAACra1lweVV3XqMSXKVpjcgC45oq3'
  );
});

test('firebase-applet-config.json contains the configured Identity Platform reCAPTCHA site key', () => {
  const raw = readFileSync(resolve(process.cwd(), 'firebase-applet-config.json'), 'utf8');
  const parsed = JSON.parse(raw);
  assert.equal(parsed.recaptchaSiteKey, '6LdwudcsAAAAACra1lweVV3XqMSXKVpjcgC45oq3');
});

test('extractAuthErrorCode extracts Firebase Auth codes from errors and message strings', () => {
  assert.equal(extractAuthErrorCode({ code: 'auth/captcha-check-failed' }), 'auth/captcha-check-failed');
  assert.equal(
    extractAuthErrorCode(new Error('Firebase: Error (auth/invalid-recaptcha-token).')),
    'auth/invalid-recaptcha-token'
  );
  assert.equal(extractAuthErrorCode('AUTH/MISSING-RECAPTCHA-TOKEN'), 'auth/missing-recaptcha-token');
  assert.equal(extractAuthErrorCode(null), '');
});

test('isFraudDefenseAuthError flags reCAPTCHA and rate-limit errors while leaving credential typos false', () => {
  assert.equal(isFraudDefenseAuthError({ code: 'auth/captcha-check-failed' }), true);
  assert.equal(isFraudDefenseAuthError({ code: 'auth/invalid-recaptcha-token' }), true);
  assert.equal(isFraudDefenseAuthError({ code: 'auth/missing-recaptcha-token' }), true);
  assert.equal(isFraudDefenseAuthError({ code: 'auth/recaptcha-not-enabled' }), true);
  assert.equal(isFraudDefenseAuthError({ code: 'auth/unauthorized-domain' }), true);
  assert.equal(isFraudDefenseAuthError({ code: 'auth/firebase-app-check-token-is-invalid.' }), true);
  assert.equal(isFraudDefenseAuthError({ code: 'auth/too-many-requests' }), true);
  assert.equal(isFraudDefenseAuthError({ code: 'auth/wrong-password' }), false);
  assert.equal(isFraudDefenseAuthError({ code: 'auth/email-already-in-use' }), false);
});

test('getFraudDefenseAuthErrorMessage returns clear Arabic errors for Fraud Defense codes and null otherwise', () => {
  const captchaMsg = getFraudDefenseAuthErrorMessage({ code: 'auth/captcha-check-failed' });
  assert.ok(captchaMsg && captchaMsg.includes('reCAPTCHA'));

  const missingTokenMsg = getFraudDefenseAuthErrorMessage({ code: 'auth/missing-recaptcha-token' });
  assert.ok(missingTokenMsg && missingTokenMsg.includes('Google'));

  const unauthorizedMsg = getFraudDefenseAuthErrorMessage(
    { code: 'auth/unauthorized-domain' },
    'mowadaf-education.github.io'
  );
  assert.ok(unauthorizedMsg && unauthorizedMsg.includes('mowadaf-education.github.io'));

  assert.equal(getFraudDefenseAuthErrorMessage({ code: 'auth/invalid-credential' }), null);
});

test('awaitFraudDefenseSafely resolves boolean cleanly and never throws on rejection or timeout', async () => {
  assert.equal(await awaitFraudDefenseSafely(Promise.resolve(true), 200), true);
  assert.equal(await awaitFraudDefenseSafely(Promise.reject(new Error('offline')), 200), false);
  assert.equal(
    await awaitFraudDefenseSafely(new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 300)), 25),
    false
  );
});
