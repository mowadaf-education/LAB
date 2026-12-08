import { Router, type Request, type Response } from 'express';
import { adminAuth, getFirebaseWebConfig } from '../lib/firebase-admin.ts';
import { ipApiLimiter } from '../middleware/rateLimit.ts';
import {
  SESSION_COOKIE_NAME,
  formatClearSessionSetCookie,
  formatPersistentSessionSetCookie,
  parseCookieHeader,
  sealSessionCookie,
  unsealSessionCookie,
  verifySessionMutationCsrf,
} from '../lib/sessionCookie.ts';

interface SecureTokenExchangeSuccess {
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

const INVALID_REFRESH_REASONS = new Set([
  'TOKEN_EXPIRED',
  'USER_DISABLED',
  'USER_NOT_FOUND',
  'INVALID_REFRESH_TOKEN',
  'INVALID_GRANT',
]);

async function exchangeRefreshTokenForIdToken(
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

export function createAuthSessionRouter(configuredCorsOrigins: string[] = []): Router {
  const router = Router();

  router.get('/api/auth/session', ipApiLimiter, async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');

    const cookies = parseCookieHeader(req.headers.cookie);
    const rawCookie = cookies[SESSION_COOKIE_NAME];
    if (!rawCookie) {
      return res.status(200).json({ authenticated: false });
    }

    const session = unsealSessionCookie(rawCookie);
    if (!session) {
      res.setHeader('Set-Cookie', formatClearSessionSetCookie());
      return res.status(200).json({ authenticated: false });
    }

    const { apiKey } = getFirebaseWebConfig();
    if (!apiKey) {
      return res.status(200).json({ authenticated: false });
    }

    const exchanged = await exchangeRefreshTokenForIdToken(session.refreshToken, apiKey);
    if (!exchanged.ok) {
      if (exchanged.fatal) {
        res.setHeader('Set-Cookie', formatClearSessionSetCookie());
      }
      return res.status(200).json({ authenticated: false, retryable: !exchanged.fatal });
    }

    try {
      const decoded = await adminAuth.verifyIdToken(exchanged.data.id_token);
      if (decoded.uid !== session.uid) {
        res.setHeader('Set-Cookie', formatClearSessionSetCookie());
        return res.status(200).json({ authenticated: false });
      }

      const rotatedRefreshToken = exchanged.data.refresh_token || session.refreshToken;
      const expiresInSec = Number.parseInt(String(exchanged.data.expires_in || '3600'), 10);
      const expirationTime =
        Date.now() + (Number.isFinite(expiresInSec) && expiresInSec > 0 ? expiresInSec : 3600) * 1000;

      const updatedEmail = typeof decoded.email === 'string' && decoded.email.trim()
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

      return res.status(200).json({
        authenticated: true,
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
      });
    } catch {
      res.setHeader('Set-Cookie', formatClearSessionSetCookie());
      return res.status(200).json({ authenticated: false });
    }
  });

  router.post('/api/auth/session', ipApiLimiter, async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');

    if (!verifySessionMutationCsrf(req, configuredCorsOrigins)) {
      return res.status(403).json({ error: 'Forbidden: Invalid session request origin.' });
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: Missing bearer token.' });
    }

    const idToken = authHeader.slice('Bearer '.length).trim();
    if (!idToken) {
      return res.status(401).json({ error: 'Unauthorized: Empty bearer token.' });
    }

    const rawRefreshToken = typeof req.body?.refreshToken === 'string' ? req.body.refreshToken.trim() : '';
    if (rawRefreshToken.length < 20 || rawRefreshToken.length > 2048 || /\s/.test(rawRefreshToken)) {
      return res.status(400).json({ error: 'Bad Request: Invalid refresh token payload.' });
    }

    try {
      const decoded = await adminAuth.verifyIdToken(idToken);
      const isAnonymous = Boolean(
        decoded.firebase?.sign_in_provider === 'anonymous' || req.body?.isAnonymous === true
      );

      const sealed = sealSessionCookie({
        uid: decoded.uid,
        ...(typeof decoded.email === 'string' && decoded.email.trim()
          ? { email: decoded.email.trim() }
          : {}),
        emailVerified: Boolean(decoded.email_verified),
        isAnonymous,
        refreshToken: rawRefreshToken,
      });

      res.setHeader('Set-Cookie', formatPersistentSessionSetCookie(sealed));
      return res.status(200).json({ ok: true, uid: decoded.uid });
    } catch {
      return res.status(401).json({ error: 'Unauthorized: Invalid Firebase ID token.' });
    }
  });

  router.delete('/api/auth/session', ipApiLimiter, (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');

    if (!verifySessionMutationCsrf(req, configuredCorsOrigins)) {
      return res.status(403).json({ error: 'Forbidden: Invalid session request origin.' });
    }

    res.setHeader('Set-Cookie', formatClearSessionSetCookie());
    return res.status(200).json({ ok: true });
  });

  return router;
}
