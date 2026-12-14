import { Router, type Request, type Response } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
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
import {
  invalidateVerifiedSessionCache,
  verifySessionCookieForRequest,
} from '../lib/sessionVerification.ts';

function isHttpsSessionRequest(req: Request): boolean {
  if (req.secure) return true;
  const forwardedProto = req.headers['x-forwarded-proto'];
  const raw = Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto;
  if (typeof raw === 'string' && raw.split(',')[0].trim().toLowerCase() === 'https') {
    return true;
  }
  const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin.trim().toLowerCase() : '';
  return originHeader.startsWith('https://');
}

export function createAuthSessionRouter(configuredCorsOrigins: string[] = []): Router {
  const router = Router();

  router.get('/api/auth/session', ipApiLimiter, async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');

    const verified = await verifySessionCookieForRequest(req, res, configuredCorsOrigins, {
      skipCache: true,
    });

    if (!verified.ok) {
      return res.status(200).json({
        authenticated: false,
        ...(verified.retryable ? { retryable: true } : {}),
      });
    }

    return res.status(200).json({
      authenticated: true,
      authUserJson: verified.authUserJson,
    });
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

      res.setHeader(
        'Set-Cookie',
        formatPersistentSessionSetCookie(sealed, undefined, { secure: isHttpsSessionRequest(req) })
      );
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

    const cookies = parseCookieHeader(req.headers.cookie);
    const rawCookie = cookies[SESSION_COOKIE_NAME];
    if (rawCookie) {
      const existing = unsealSessionCookie(rawCookie);
      if (existing) {
        invalidateVerifiedSessionCache(existing.uid, existing.refreshToken);
      }
    }

    res.setHeader(
      'Set-Cookie',
      formatClearSessionSetCookie({ secure: isHttpsSessionRequest(req) })
    );
    return res.status(200).json({ ok: true });
  });

  return router;
}
