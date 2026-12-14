import type { Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth, getFirebaseWebConfig } from './firebase-admin.ts';
import {
  SESSION_COOKIE_NAME,
  formatClearSessionSetCookie,
  formatPersistentSessionSetCookie,
  parseCookieHeader,
  sealSessionCookie,
  unsealSessionCookie,
  verifySessionMutationCsrf,
  type SessionCookiePayload,
} from './sessionCookie.ts';

export interface SecureTokenExchangeSuccess {
  id_token: string;
  refresh_token: string;
  expires_in: string;
  user_id?: string;
}

interface SecureTokenExchangeError {
  error?: {
    message?: string;
  };
}

export const INVALID_REFRESH_REASONS = new Set([
  'TOKEN_EXPIRED',
  'USER_DISABLED',
  'USER_NOT_FOUND',
  'INVALID_REFRESH_TOKEN',
  'INVALID_GRANT',
]);

const MUTATING_HTTP_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const VERIFIED_SESSION_CACHE_TTL_MS = 4 * 60 * 1000;

interface CachedVerifiedSession {
  decodedToken: DecodedIdToken;
  rotatedRefreshToken: string;
  accessToken: string;
  expirationTime: number;
  email?: string;
  emailVerified: boolean;
  isAnonymous: boolean;
  apiKey: string;
  expiresAt: number;
}

const verifiedSessionCache = new Map<string, CachedVerifiedSession>();

export function getConfiguredCorsOrigins(): string[] {
  const rawEntries = [
    process.env.APP_URL,
    ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : []),
  ];
  return rawEntries
    .map((value) => (typeof value === 'string' ? value.trim() : ''))
    .filter((value) => value.length > 0);
}

export function invalidateVerifiedSessionCache(uid?: string, refreshToken?: string): void {
  if (!uid && !refreshToken) {
    verifiedSessionCache.clear();
    return;
  }
  if (uid && refreshToken) {
    verifiedSessionCache.delete(`${uid}:${refreshToken}`);
    return;
  }
  if (uid) {
    const prefix = `${uid}:`;
    for (const key of verifiedSessionCache.keys()) {
      if (key.startsWith(prefix)) {
        verifiedSessionCache.delete(key);
      }
    }
  }
}

export async function exchangeRefreshTokenForIdToken(
  refreshToken: string,
  apiKey: string
): Promise<{ ok: true; data: SecureTokenExchangeSuccess } | { ok: false; fatal: boolean }> {
  if (!apiKey) {
    return { ok: false, fatal: false };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    });

    const response = await fetch(
      `https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
        signal: controller.signal,
      }
    );

    const payload = (await response.json().catch(() => ({}))) as SecureTokenExchangeSuccess &
      SecureTokenExchangeError;

    if (!response.ok || !payload.id_token) {
      const reason = String(payload?.error?.message || '').toUpperCase();
      const fatal = response.status === 400 && INVALID_REFRESH_REASONS.has(reason);
      return { ok: false, fatal };
    }

    return { ok: true, data: payload };
  } catch {
    return { ok: false, fatal: false };
  } finally {
    clearTimeout(timeout);
  }
}

export interface SessionCookieVerificationDeps {
  unsealCookieFn?: (token: string) => SessionCookiePayload | null;
  exchangeRefreshTokenFn?: typeof exchangeRefreshTokenForIdToken;
  verifyIdTokenFn?: (idToken: string) => Promise<DecodedIdToken>;
  verifyCsrfFn?: (req: Pick<Request, 'headers'>, configuredCorsOrigins: string[]) => boolean;
  apiKeyOverride?: string;
  skipCache?: boolean;
}

export type SessionCookieVerificationResult =
  | {
      ok: true;
      decodedToken: DecodedIdToken;
      authUserJson: {
        uid: string;
        email?: string;
        emailVerified: boolean;
        isAnonymous: boolean;
        apiKey: string;
        appName: string;
        stsTokenManager: {
          refreshToken: string;
          accessToken: string;
          expirationTime: number;
        };
      };
    }
  | {
      ok: false;
      reason: 'missing' | 'csrf' | 'invalid' | 'unavailable';
      retryable?: boolean;
    };

export async function verifySessionCookieForRequest(
  req: Pick<Request, 'headers' | 'method'>,
  res: Pick<Response, 'setHeader'>,
  configuredCorsOrigins: string[] = getConfiguredCorsOrigins(),
  deps: SessionCookieVerificationDeps = {}
): Promise<SessionCookieVerificationResult> {
  const cookies = parseCookieHeader(req.headers.cookie);
  const rawCookie = cookies[SESSION_COOKIE_NAME];
  if (!rawCookie) {
    return { ok: false, reason: 'missing' };
  }

  const method = String(req.method || 'GET').toUpperCase();
  if (MUTATING_HTTP_METHODS.has(method)) {
    const csrfCheck = deps.verifyCsrfFn || verifySessionMutationCsrf;
    if (!csrfCheck(req, configuredCorsOrigins)) {
      return { ok: false, reason: 'csrf' };
    }
  }

  const unsealFn = deps.unsealCookieFn || unsealSessionCookie;
  const session = unsealFn(rawCookie);
  if (!session) {
    res.setHeader('Set-Cookie', formatClearSessionSetCookie());
    return { ok: false, reason: 'invalid' };
  }

  const apiKey = deps.apiKeyOverride ?? getFirebaseWebConfig().apiKey;
  if (!apiKey) {
    return { ok: false, reason: 'unavailable', retryable: true };
  }

  const cacheKey = `${session.uid}:${session.refreshToken}`;
  if (!deps.skipCache && !deps.exchangeRefreshTokenFn && !deps.verifyIdTokenFn) {
    const cached = verifiedSessionCache.get(cacheKey);
    const now = Date.now();
    if (cached && cached.expiresAt > now) {
      return {
        ok: true,
        decodedToken: cached.decodedToken,
        authUserJson: {
          uid: cached.decodedToken.uid,
          ...(cached.email ? { email: cached.email } : {}),
          emailVerified: cached.emailVerified,
          isAnonymous: cached.isAnonymous,
          apiKey: cached.apiKey,
          appName: '[DEFAULT]',
          stsTokenManager: {
            refreshToken: cached.rotatedRefreshToken,
            accessToken: cached.accessToken,
            expirationTime: cached.expirationTime,
          },
        },
      };
    }
  }

  const exchangeFn = deps.exchangeRefreshTokenFn || exchangeRefreshTokenForIdToken;
  const exchanged = await exchangeFn(session.refreshToken, apiKey);
  if (!exchanged.ok) {
    verifiedSessionCache.delete(cacheKey);
    if (exchanged.fatal) {
      res.setHeader('Set-Cookie', formatClearSessionSetCookie());
      return { ok: false, reason: 'invalid', retryable: false };
    }
    return { ok: false, reason: 'unavailable', retryable: true };
  }

  try {
    const verifyFn = deps.verifyIdTokenFn || ((idToken: string) => adminAuth.verifyIdToken(idToken));
    const decoded = await verifyFn(exchanged.data.id_token);
    if (decoded.uid !== session.uid) {
      verifiedSessionCache.delete(cacheKey);
      res.setHeader('Set-Cookie', formatClearSessionSetCookie());
      return { ok: false, reason: 'invalid', retryable: false };
    }

    const rotatedRefreshToken = exchanged.data.refresh_token || session.refreshToken;
    const expiresInSec = Number.parseInt(String(exchanged.data.expires_in || '3600'), 10);
    const expirationTime =
      Date.now() + (Number.isFinite(expiresInSec) && expiresInSec > 0 ? expiresInSec : 3600) * 1000;

    const updatedEmail =
      typeof decoded.email === 'string' && decoded.email.trim()
        ? decoded.email.trim()
        : session.email;
    const updatedEmailVerified =
      typeof decoded.email_verified === 'boolean' ? decoded.email_verified : session.emailVerified;

    const resealed = sealSessionCookie({
      uid: decoded.uid,
      ...(updatedEmail ? { email: updatedEmail } : {}),
      emailVerified: updatedEmailVerified,
      isAnonymous: session.isAnonymous,
      refreshToken: rotatedRefreshToken,
    });

    res.setHeader('Set-Cookie', formatPersistentSessionSetCookie(resealed));

    if (!deps.skipCache && !deps.exchangeRefreshTokenFn && !deps.verifyIdTokenFn) {
      const ttl = Math.min(VERIFIED_SESSION_CACHE_TTL_MS, Math.max(0, expirationTime - Date.now() - 60_000));
      if (ttl > 5000) {
        verifiedSessionCache.set(`${decoded.uid}:${rotatedRefreshToken}`, {
          decodedToken: decoded,
          rotatedRefreshToken,
          accessToken: exchanged.data.id_token,
          expirationTime,
          email: updatedEmail,
          emailVerified: updatedEmailVerified,
          isAnonymous: session.isAnonymous,
          apiKey,
          expiresAt: Date.now() + ttl,
        });
      }
    }

    return {
      ok: true,
      decodedToken: decoded,
      authUserJson: {
        uid: decoded.uid,
        ...(updatedEmail ? { email: updatedEmail } : {}),
        emailVerified: updatedEmailVerified,
        isAnonymous: session.isAnonymous,
        apiKey,
        appName: '[DEFAULT]',
        stsTokenManager: {
          refreshToken: rotatedRefreshToken,
          accessToken: exchanged.data.id_token,
          expirationTime,
        },
      },
    };
  } catch {
    verifiedSessionCache.delete(cacheKey);
    res.setHeader('Set-Cookie', formatClearSessionSetCookie());
    return { ok: false, reason: 'invalid', retryable: false };
  }
}
