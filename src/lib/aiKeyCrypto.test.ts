import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyGeminiApiError,
  decryptApiKey,
  encryptApiKey,
  maskApiKeyLast4,
  validateGeminiApiKeyFormat,
} from './aiKeyCrypto';

test('validateGeminiApiKeyFormat accepts arbitrary unpredictable API key formats cleanly', () => {
  assert.equal(validateGeminiApiKeyFormat('').valid, false);
  assert.equal(validateGeminiApiKeyFormat('short-key').valid, false);
  assert.equal(validateGeminiApiKeyFormat('keyWith SpaceInside1234567890').valid, false);

  const nonAiza = validateGeminiApiKeyFormat('sk-custom-random-token_1234567890+ABC/=');
  assert.equal(nonAiza.valid, true);
  assert.equal(nonAiza.cleaned, 'sk-custom-random-token_1234567890+ABC/=');

  const valid = validateGeminiApiKeyFormat('  rnd_9f8e7d6c5b4a3210_customKey  ');
  assert.equal(valid.valid, true);
  assert.equal(valid.cleaned, 'rnd_9f8e7d6c5b4a3210_customKey');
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

test('sanitizeClientEncryptedEnvelope validates uid ownership and envelope shape', async () => {
  const { sanitizeClientEncryptedEnvelope, saveUserAiKey, resolveGeminiKeyForUser } = await import('./userAiKeyVault.ts');
  const secret = 'test-vault-encryption-secret-32-chars-min';
  process.env.AI_KEY_ENCRYPTION_SECRET = secret;

  const env = encryptApiKey('rnd_custom_user_key_123456', secret);
  assert.ok(sanitizeClientEncryptedEnvelope({ uid: 'user-1', ...env }, 'user-1'));
  assert.equal(sanitizeClientEncryptedEnvelope({ uid: 'other-user', ...env }, 'user-1'), null);
  assert.equal(sanitizeClientEncryptedEnvelope({ ...env, encryptedKey: 'short' }, 'user-1'), null);

  // Also test saveUserAiKey + resolveGeminiKeyForUser with ephemeral secret fallback
  delete process.env.AI_KEY_ENCRYPTION_SECRET;
  const saved = await saveUserAiKey('user-ephemeral-test', 'rnd_custom_user_key_987654');
  assert.equal(saved.hasPersonalKey, true);
  assert.equal(saved.keyLast4, '7654');
  assert.equal(saved.storageMode, 'client_firestore');
  assert.equal(saved.persistentEncryption, false);
  assert.ok(saved.encryptedEnvelope);

  const resolved = await resolveGeminiKeyForUser('user-ephemeral-test', {
    preferPersonalKey: true,
    encryptedEnvelope: saved.encryptedEnvelope,
  });
  assert.equal(resolved.apiKey, 'rnd_custom_user_key_987654');
  assert.equal(resolved.keySource, 'personal');
});

