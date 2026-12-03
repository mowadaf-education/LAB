import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyGeminiApiError,
  decryptApiKey,
  encryptApiKey,
  maskApiKeyLast4,
  validateGeminiApiKeyFormat,
} from './aiKeyCrypto';

test('validateGeminiApiKeyFormat validates Google AI Studio key format cleanly', () => {
  assert.equal(validateGeminiApiKeyFormat('').valid, false);
  assert.equal(validateGeminiApiKeyFormat('AIzaSyWith SpaceInside1234567890').valid, false);
  assert.equal(validateGeminiApiKeyFormat('sk-not-a-gemini-key-123456789012345').valid, false);

  const valid = validateGeminiApiKeyFormat('  AIzaSyDemoTestKey_1234567890ABCDEFGHIJ  ');
  assert.equal(valid.valid, true);
  assert.equal(valid.cleaned, 'AIzaSyDemoTestKey_1234567890ABCDEFGHIJ');
});

test('encryptApiKey and decryptApiKey round-trip AES-256-GCM envelope securely', () => {
  const secret = 'test-vault-encryption-secret-32-chars-min';
  const plainKey = 'AIzaSyDemoSecretKeyForTesting_9876543210';

  const envelope1 = encryptApiKey(plainKey, secret);
  const envelope2 = encryptApiKey(plainKey, secret);

  // Random IV must produce distinct ciphertexts for the same plaintext
  assert.notEqual(envelope1.iv, envelope2.iv);
  assert.notEqual(envelope1.encryptedKey, envelope2.encryptedKey);
  assert.equal(envelope1.keyLast4, maskApiKeyLast4(plainKey));
  assert.equal(envelope1.keyLast4, '3210');
  assert.equal(envelope1.keyVersion, 1);

  assert.equal(decryptApiKey(envelope1, secret), plainKey);
  assert.equal(decryptApiKey(envelope2, secret), plainKey);
});

test('decryptApiKey fails on wrong secret or tampered ciphertext/authTag', () => {
  const secret = 'test-vault-encryption-secret-32-chars-min';
  const wrongSecret = 'another-vault-secret-that-must-reject';
  const envelope = encryptApiKey('AIzaSyDemoSecretKeyForTesting_9876543210', secret);

  assert.throws(() => decryptApiKey(envelope, wrongSecret));

  const tampered = {
    ...envelope,
    authTag: Buffer.from('0000000000000000').toString('base64'),
  };
  assert.throws(() => decryptApiKey(tampered, secret));
});

test('classifyGeminiApiError differentiates invalid personal keys vs shared quota limits', () => {
  const invalidPersonal = classifyGeminiApiError(
    { status: 400, message: 'API_KEY_INVALID: API key not valid.' },
    'personal'
  );
  assert.equal(invalidPersonal.code, 'USER_KEY_INVALID');
  assert.equal(invalidPersonal.statusCode, 400);

  const sharedQuota = classifyGeminiApiError(
    { status: 429, message: 'RESOURCE_EXHAUSTED quota exceeded' },
    'shared'
  );
  assert.equal(sharedQuota.code, 'KEY_QUOTA_EXCEEDED');
  assert.equal(sharedQuota.statusCode, 429);
});
