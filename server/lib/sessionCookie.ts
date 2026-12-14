import crypto from 'node:crypto';
import type { Request } from 'express';
import { isCorsOriginAllowed } from '../../src/utils/aiEndpointUtils.ts';

export const SESSION_COOKIE_NAME = 'mekhbari_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
export const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_SECONDS * 1000;

const SESSION_AAD = Buffer.from('mekhbari:session:v1', 'utf8');
const SESSION_KEY_DOMAIN = 'education-dz-lab:session-cookie:v1:';

let ephemeralProcessSecret: Buffer | null = null;

export interface SessionCookiePayload {
  uid: string;
  email?: string;
  emailVerified: boolean;
  isAnonymous: boolean;
  refreshToken: string;
  iat: number;
  exp: number;
}

export function resolveSessionSigningKey(envSecret?: string | null): Buffer {
  const candidate =
    typeof envSecret === 'string' && envSecret.trim().length >= 16
      ? envSecret.trim()
      : (process.env.SESSION_SECRET || process.env.AI_KEY_ENCRYPTION_SECRET || '').trim();

  if (candidate.length >= 16) {
    return crypto.createHash('sha256').update(`${SESSION_KEY_DOMAIN}${candidate}`, 'utf8').digest();
  }

  if (!ephemeralProcessSecret) {
    ephemeralProcessSecret = crypto.randomBytes(32);
  }
  return ephemeralProcessSecret;
}

export function sealSessionCookie(
  payload: Omit<SessionCookiePayload, 'iat' | 'exp'> & { iat?: number; exp?: number },
  secretOverride?: string | null,
  nowMs: number = Date.now()
): string {
  const cleanUid = typeof payload.uid === 'string' ? payload.uid.trim() : '';
  const cleanRefreshToken = typeof payload.refreshToken === 'string' ? payload.refreshToken.trim() : '';
  if (!cleanUid || !cleanRefreshToken) {
    throw new Error('Cannot seal session cookie without uid and refreshToken.');
  }

  const normalized: SessionCookiePayload = {
    uid: cleanUid,
    ...(typeof payload.email === 'string' && payload.email.trim()
      ? { email: payload.email.trim() }
      : {}),
    emailVerified: Boolean(payload.emailVerified),
    isAnonymous: Boolean(payload.isAnonymous),
    refreshToken: cleanRefreshToken,
    iat: typeof payload.iat === 'number' ? payload.iat : nowMs,
    exp: typeof payload.exp === 'number' ? payload.exp : nowMs + SESSION_MAX_AGE_MS,
  };

  const key = resolveSessionSigningKey(secretOverride);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(SESSION_AAD);

  const plaintext = Buffer.from(JSON.stringify(normalized), 'utf8');
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return [
    'v1',
    iv.toString('base64url'),
    authTag.toString('base64url'),
    ciphertext.toString('base64url'),
  ].join('.');
}

export function unsealSessionCookie(
  token: string,
  secretOverride?: string | null,
  nowMs: number = Date.now()
): SessionCookiePayload | null {
  if (typeof token !== 'string' || !token.trim()) return null;
  const parts = token.trim().split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') return null;

  try {
    const iv = Buffer.from(parts[1], 'base64url');
    const authTag = Buffer.from(parts[2], 'base64url');
    const ciphertext = Buffer.from(parts[3], 'base64url');

    if (iv.length !== 12 || authTag.length !== 16 || ciphertext.length === 0) {
      return null;
    }

    const key = resolveSessionSigningKey(secretOverride);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAAD(SESSION_AAD);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    const parsed = JSON.parse(decrypted) as Partial<SessionCookiePayload>;

    if (
      typeof parsed.uid !== 'string' ||
      !parsed.uid.trim() ||
      typeof parsed.refreshToken !== 'string' ||
      !parsed.refreshToken.trim() ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= nowMs
    ) {
      return null;
    }

    return {
      uid: parsed.uid.trim(),
      ...(typeof parsed.email === 'string' && parsed.email.trim() ? { email: parsed.email.trim() } : {}),
      emailVerified: Boolean(parsed.emailVerified),
      isAnonymous: Boolean(parsed.isAnonymous),
      refreshToken: parsed.refreshToken.trim(),
      iat: typeof parsed.iat === 'number' ? parsed.iat : nowMs,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function parseCookieHeader(cookieHeader?: string | null): Record<string, string> {
  if (typeof cookieHeader !== 'string' || !cookieHeader.trim()) return {};
  const cookies: Record<string, string> = {};
  for (const segment of cookieHeader.split(';')) {
    const eqIndex = segment.indexOf('=');
    if (eqIndex <= 0) continue;
    const name = segment.slice(0, eqIndex).trim();
    const rawValue = segment.slice(eqIndex + 1).trim();
    if (!name) continue;
    try {
      cookies[name] = decodeURIComponent(rawValue);
    } catch {
      cookies[name] = rawValue;
    }
  }
  return cookies;
}

export interface SessionSetCookieOptions {
  secure?: boolean;
}

export function formatPersistentSessionSetCookie(
  sealedValue: string,
  maxAgeSeconds: number = SESSION_MAX_AGE_SECONDS,
  options: SessionSetCookieOptions = {}
): string {
  const safeMaxAge = Math.max(0, Math.floor(maxAgeSeconds));
  const useSecure = options.secure ?? true;
  if (!useSecure) {
    return `${SESSION_COOKIE_NAME}=${encodeURIComponent(sealedValue)}; Max-Age=${safeMaxAge}; Path=/; HttpOnly; SameSite=Lax`;
  }
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(sealedValue)}; Max-Age=${safeMaxAge}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned`;
}

export function formatClearSessionSetCookie(options: SessionSetCookieOptions = {}): string {
  const useSecure = options.secure ?? true;
  if (!useSecure) {
    return `${SESSION_COOKIE_NAME}=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax`;
  }
  return `${SESSION_COOKIE_NAME}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=None; Partitioned`;
}

function normalizeHostHeader(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return '';
  return raw.split(',')[0].trim().toLowerCase();
}

export function verifySessionMutationCsrf(
  req: Pick<Request, 'headers'>,
  configuredCorsOrigins: string[] = []
): boolean {
  const expectedHosts = new Set<string>();
  const forwardedHost = normalizeHostHeader(req.headers['x-forwarded-host']);
  const host = normalizeHostHeader(req.headers.host);
  if (forwardedHost) expectedHosts.add(forwardedHost);
  if (host) expectedHosts.add(host);

  const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
  if (originHeader) {
    try {
      const originUrl = new URL(originHeader);
      if (expectedHosts.has(originUrl.host.toLowerCase())) {
        return true;
      }
      if (isCorsOriginAllowed(originHeader, configuredCorsOrigins)) {
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  const refererHeader = typeof req.headers.referer === 'string' ? req.headers.referer.trim() : '';
  if (refererHeader) {
    try {
      const refererUrl = new URL(refererHeader);
      if (
        expectedHosts.has(refererUrl.host.toLowerCase()) ||
        isCorsOriginAllowed(refererUrl.origin, configuredCorsOrigins)
      ) {
        return true;
      }
    } catch {
      return false;
    }
  }

  const requestedWith = typeof req.headers['x-requested-with'] === 'string'
    ? req.headers['x-requested-with'].trim()
    : '';
  return Boolean(requestedWith);
}
