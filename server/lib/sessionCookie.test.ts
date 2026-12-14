import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SESSION_COOKIE_NAME,
  formatClearSessionSetCookie,
  formatPersistentSessionSetCookie,
  parseCookieHeader,
  sealSessionCookie,
  unsealSessionCookie,
  verifySessionMutationCsrf,
} from './sessionCookie';

const TEST_SECRET = 'test-session-secret-key-with-sufficient-entropy-0123456789';

test('sealSessionCookie and unsealSessionCookie round-trip valid session payloads', () => {
  const now = 1_750_000_000_000;
  const sealed = sealSessionCookie(
    {
      uid: 'user-123',
      email: 'lab@example.dz',
      emailVerified: true,
      isAnonymous: false,
      refreshToken: 'refresh-token-abc',
    },
    TEST_SECRET,
    now
  );

  assert.ok(sealed.startsWith('v1.'));
  assert.ok(sealed.length < 1024, 'Sealed cookie must stay well under 4KB cookie limit');

  const unsealed = unsealSessionCookie(sealed, TEST_SECRET, now + 1000);
  assert.ok(unsealed);
  assert.equal(unsealed.uid, 'user-123');
  assert.equal(unsealed.email, 'lab@example.dz');
  assert.equal(unsealed.emailVerified, true);
  assert.equal(unsealed.isAnonymous, false);
  assert.equal(unsealed.refreshToken, 'refresh-token-abc');
  assert.equal(unsealed.iat, now);
  assert.ok(unsealed.exp > now);
});

test('unsealSessionCookie rejects tampered tokens, wrong secrets, and expired sessions', () => {
  const now = 1_750_000_000_000;
  const sealed = sealSessionCookie(
    {
      uid: 'user-123',
      emailVerified: false,
      isAnonymous: false,
      refreshToken: 'refresh-token-xyz',
      exp: now + 60_000,
    },
    TEST_SECRET,
    now
  );

  // Tamper with ciphertext
  const parts = sealed.split('.');
  const lastChar = parts[3].slice(-1) === 'A' ? 'B' : 'A';
  parts[3] = parts[3].slice(0, -1) + lastChar;
  assert.equal(unsealSessionCookie(parts.join('.'), TEST_SECRET, now + 1000), null);

  // Wrong secret
  assert.equal(
    unsealSessionCookie(sealed, 'different-session-secret-key-0987654321', now + 1000),
    null
  );

  // Expired
  assert.equal(unsealSessionCookie(sealed, TEST_SECRET, now + 60_000), null);
});

test('sealSessionCookie rejects missing uid or refreshToken', () => {
  assert.throws(() => {
    sealSessionCookie(
      {
        uid: '',
        emailVerified: false,
        isAnonymous: false,
        refreshToken: 'rt-1',
      },
      TEST_SECRET
    );
  });

  assert.throws(() => {
    sealSessionCookie(
      {
        uid: 'u-1',
        emailVerified: false,
        isAnonymous: false,
        refreshToken: '',
      },
      TEST_SECRET
    );
  });
});

test('parseCookieHeader extracts and decodes session cookies accurately', () => {
  const cookies = parseCookieHeader(
    `theme=dark; ${SESSION_COOKIE_NAME}=v1.abc%2Bdef.ghi.jkl; other=123`
  );
  assert.equal(cookies.theme, 'dark');
  assert.equal(cookies[SESSION_COOKIE_NAME], 'v1.abc+def.ghi.jkl');
  assert.equal(cookies.other, '123');
});

test('Set-Cookie formatters enforce HttpOnly, Secure, SameSite=None, Partitioned', () => {
  const setHeader = formatPersistentSessionSetCookie('v1.sealed.token.here', 3600);
  assert.ok(setHeader.includes(`${SESSION_COOKIE_NAME}=v1.sealed.token.here`));
  assert.ok(setHeader.includes('Max-Age=3600'));
  assert.ok(setHeader.includes('Path=/'));
  assert.ok(setHeader.includes('HttpOnly'));
  assert.ok(setHeader.includes('Secure'));
  assert.ok(setHeader.includes('SameSite=None'));
  assert.ok(setHeader.includes('Partitioned'));

  const clearHeader = formatClearSessionSetCookie();
  assert.ok(clearHeader.includes(`${SESSION_COOKIE_NAME}=;`));
  assert.ok(clearHeader.includes('Max-Age=0'));
  assert.ok(clearHeader.includes('HttpOnly'));
  assert.ok(clearHeader.includes('SameSite=None'));
  assert.ok(clearHeader.includes('Partitioned'));

  const localHttpHeader = formatPersistentSessionSetCookie('v1.sealed.token.here', 3600, {
    secure: false,
  });
  assert.ok(localHttpHeader.includes('HttpOnly'));
  assert.ok(localHttpHeader.includes('SameSite=Lax'));
  assert.ok(!localHttpHeader.includes('Secure'));
  assert.ok(!localHttpHeader.includes('Partitioned'));
});

test('verifySessionMutationCsrf allows same-origin and configured CORS origins and blocks foreign origins', () => {
  assert.equal(
    verifySessionMutationCsrf({
      headers: {
        host: 'app.example.dz',
        origin: 'https://app.example.dz',
      },
    }),
    true
  );

  assert.equal(
    verifySessionMutationCsrf({
      headers: {
        host: 'internal-backend:3000',
        'x-forwarded-host': 'preview.aistudio.google.com',
        origin: 'https://preview.aistudio.google.com',
      },
    }),
    true
  );

  assert.equal(
    verifySessionMutationCsrf(
      {
        headers: {
          host: 'api.example.dz',
          origin: 'https://spa.example.dz',
        },
      },
      ['https://spa.example.dz']
    ),
    true
  );

  assert.equal(
    verifySessionMutationCsrf({
      headers: {
        host: 'app.example.dz',
        origin: 'https://attacker.example.com',
      },
    }),
    false
  );

  assert.equal(
    verifySessionMutationCsrf({
      headers: {
        host: 'app.example.dz',
        referer: 'https://app.example.dz/#/settings',
      },
    }),
    true
  );

  assert.equal(
    verifySessionMutationCsrf({
      headers: {
        host: 'app.example.dz',
        'x-requested-with': 'XMLHttpRequest',
      },
    }),
    true
  );

  assert.equal(
    verifySessionMutationCsrf({
      headers: {
        host: 'app.example.dz',
      },
    }),
    false
  );
});
