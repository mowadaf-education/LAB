import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { createRequireAuth, resolveVerifiedSchoolId, type AuthRequest } from './auth.ts';
import { SESSION_COOKIE_NAME, sealSessionCookie } from '../lib/sessionCookie.ts';
import { verifySessionCookieForRequest } from '../lib/sessionVerification.ts';

describe('resolveVerifiedSchoolId security guarantees', () => {
  it('allows verified admin users to scope to requested header schoolId', async () => {
    const result = await resolveVerifiedSchoolId('admin-1', 'school-999', true);
    assert.equal(result, 'school-999');
  });

  it('fails closed to uid when lookup throws instead of trusting client headerSchoolId', async () => {
    const result = await resolveVerifiedSchoolId(
      'user-123',
      'spoofed-school-456',
      false,
      async () => {
        throw new Error('Simulated Firestore outage');
      }
    );
    assert.equal(result, 'user-123');
  });

  it('throws mismatch error when non-admin requests a different school than membership', async () => {
    await assert.rejects(
      () =>
        resolveVerifiedSchoolId(
          'user-123',
          'other-school',
          false,
          async () => 'school-abc'
        ),
      /School membership mismatch/
    );
  });

  it('returns matching schoolId when header matches user membership', async () => {
    const result = await resolveVerifiedSchoolId(
      'user-123',
      'school-abc',
      false,
      async () => 'school-abc'
    );
    assert.equal(result, 'school-abc');
  });
});

function createMockResponse() {
  const headers = new Map<string, string | string[]>();
  let statusCode = 200;
  let bodyPayload: unknown = null;

  const res = {
    setHeader(name: string, value: string | string[]) {
      headers.set(name.toLowerCase(), value);
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(payload: unknown) {
      bodyPayload = payload;
      return res;
    },
    getStatus: () => statusCode,
    getBody: () => bodyPayload,
    getHeader: (name: string) => headers.get(name.toLowerCase()),
  };
  return res;
}

describe('requireAuth bearer and encrypted session cookie validation', () => {
  it('authenticates valid encrypted HttpOnly session cookie when Authorization header is absent', async () => {
    const sealed = sealSessionCookie({
      uid: 'cookie-user-1',
      email: 'teacher@example.dz',
      emailVerified: true,
      isAnonymous: false,
      refreshToken: 'refresh-token-valid-1234567890',
    });

    const middleware = createRequireAuth({
      lookupSchoolId: async () => 'school-dz-1',
      verifySessionCookieFn: (req, res, origins) =>
        verifySessionCookieForRequest(req, res, origins, {
          apiKeyOverride: 'fake-api-key',
          skipCache: true,
          exchangeRefreshTokenFn: async () => ({
            ok: true,
            data: {
              id_token: 'fresh-id-token',
              refresh_token: 'rotated-refresh-token-1234567890',
              expires_in: '3600',
            },
          }),
          verifyIdTokenFn: async () =>
            ({
              uid: 'cookie-user-1',
              email: 'teacher@example.dz',
              email_verified: true,
            }) as DecodedIdToken,
        }),
    });

    const req = {
      method: 'GET',
      headers: {
        host: 'app.example.dz',
        cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(sealed)}`,
      },
    } as unknown as AuthRequest;
    const res = createMockResponse();
    let nextCalled = false;

    await middleware(req, res as unknown as Response, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user?.uid, 'cookie-user-1');
    assert.equal(req.schoolId, 'school-dz-1');
    const rotatedCookie = String(res.getHeader('set-cookie') || '');
    assert.ok(rotatedCookie.includes(`${SESSION_COOKIE_NAME}=`));
    assert.ok(rotatedCookie.includes('HttpOnly'));
    assert.ok(rotatedCookie.includes('SameSite=None'));
    assert.ok(rotatedCookie.includes('Partitioned'));
  });

  it('blocks cross-site cookie-authenticated mutations without allowed Origin or X-Requested-With', async () => {
    const sealed = sealSessionCookie({
      uid: 'cookie-user-2',
      emailVerified: true,
      isAnonymous: false,
      refreshToken: 'refresh-token-valid-1234567890',
    });

    const middleware = createRequireAuth({
      configuredCorsOrigins: ['https://mowadaf-education.github.io'],
      verifySessionCookieFn: (req, res, origins) =>
        verifySessionCookieForRequest(req, res, origins, {
          apiKeyOverride: 'fake-api-key',
          skipCache: true,
        }),
    });

    const req = {
      method: 'POST',
      headers: {
        host: 'api.example.dz',
        origin: 'https://evil.example.com',
        cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(sealed)}`,
      },
    } as unknown as AuthRequest;
    const res = createMockResponse();
    let nextCalled = false;

    await middleware(req, res as unknown as Response, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.getStatus(), 403);
  });

  it('permits GitHub Pages cross-origin cookie-authenticated mutations when configured', async () => {
    const sealed = sealSessionCookie({
      uid: 'cookie-user-gh',
      email: 'lab@example.dz',
      emailVerified: true,
      isAnonymous: false,
      refreshToken: 'refresh-token-valid-1234567890',
    });

    const middleware = createRequireAuth({
      configuredCorsOrigins: [],
      lookupSchoolId: async () => 'school-gh-1',
      verifySessionCookieFn: (req, res, origins) =>
        verifySessionCookieForRequest(req, res, origins, {
          apiKeyOverride: 'fake-api-key',
          skipCache: true,
          exchangeRefreshTokenFn: async () => ({
            ok: true,
            data: {
              id_token: 'fresh-id-token-gh',
              refresh_token: 'refresh-token-valid-1234567890',
              expires_in: '3600',
            },
          }),
          verifyIdTokenFn: async () =>
            ({
              uid: 'cookie-user-gh',
              email: 'lab@example.dz',
              email_verified: true,
            }) as DecodedIdToken,
        }),
    });

    const req = {
      method: 'POST',
      headers: {
        host: 'cloudrun-api.europe-west2.run.app',
        origin: 'https://mowadaf-education.github.io',
        cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(sealed)}`,
      },
    } as unknown as AuthRequest;
    const res = createMockResponse();
    let nextCalled = false;

    await middleware(req, res as unknown as Response, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user?.uid, 'cookie-user-gh');
  });

  it('rejects missing credentials with 401 and clears tampered session cookies', async () => {
    const middleware = createRequireAuth({
      verifySessionCookieFn: (req, res, origins) =>
        verifySessionCookieForRequest(req, res, origins, {
          apiKeyOverride: 'fake-api-key',
          skipCache: true,
        }),
    });

    const missingReq = { method: 'GET', headers: { host: 'app.example.dz' } } as unknown as AuthRequest;
    const missingRes = createMockResponse();
    await middleware(missingReq, missingRes as unknown as Response, () => {});
    assert.equal(missingRes.getStatus(), 401);

    const tamperedReq = {
      method: 'GET',
      headers: {
        host: 'app.example.dz',
        cookie: `${SESSION_COOKIE_NAME}=v1.tampered.cookie.value`,
      },
    } as unknown as AuthRequest;
    const tamperedRes = createMockResponse();
    await middleware(tamperedReq, tamperedRes as unknown as Response, () => {});
    assert.equal(tamperedRes.getStatus(), 401);
    assert.ok(String(tamperedRes.getHeader('set-cookie') || '').includes('Max-Age=0'));
  });
});
