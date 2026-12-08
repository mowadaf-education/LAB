import { Request, Response, NextFunction } from 'express';
import { adminAuth, getAdminFirestore } from '../lib/firebase-admin.ts';
import { DecodedIdToken } from 'firebase-admin/auth';
import {
  getConfiguredCorsOrigins,
  verifySessionCookieForRequest,
  type SessionCookieVerificationDeps,
} from '../lib/sessionVerification.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  schoolId?: string;
  isAdmin?: boolean;
  isOwner?: boolean;
}

const schoolMembershipCache = new Map<string, { schoolId: string; expiresAt: number }>();

export async function resolveVerifiedSchoolId(
  uid: string,
  headerSchoolId?: string,
  isAdminUser?: boolean,
  lookupSchoolId?: (targetUid: string) => Promise<string | undefined>
): Promise<string> {
  if (isAdminUser && headerSchoolId) {
    return headerSchoolId;
  }

  const now = Date.now();
  if (!lookupSchoolId) {
    const cached = schoolMembershipCache.get(uid);
    if (cached && cached.expiresAt > now) {
      if (headerSchoolId && headerSchoolId !== cached.schoolId && !isAdminUser) {
        throw new Error('School membership mismatch: User does not belong to the requested school.');
      }
      return cached.schoolId;
    }
  }

  try {
    let resolvedId = uid;
    if (lookupSchoolId) {
      const customId = await lookupSchoolId(uid);
      if (customId) resolvedId = customId;
    } else {
      const fs = getAdminFirestore();
      const userDoc = await fs.collection('users').doc(uid).get();
      if (userDoc.exists) {
        const data = userDoc.data();
        if (typeof data?.schoolId === 'string' && data.schoolId) {
          resolvedId = data.schoolId;
        }
      }

      schoolMembershipCache.set(uid, {
        schoolId: resolvedId,
        expiresAt: now + 5 * 60 * 1000,
      });
    }

    if (headerSchoolId && headerSchoolId !== resolvedId && !isAdminUser) {
      throw new Error('School membership mismatch: User does not belong to the requested school.');
    }

    return resolvedId;
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('membership mismatch')) {
      throw err;
    }
    return uid;
  }
}

export interface RequireAuthDeps {
  verifyBearerTokenFn?: (token: string) => Promise<DecodedIdToken>;
  verifySessionCookieFn?: (
    req: Pick<Request, 'headers' | 'method'>,
    res: Pick<Response, 'setHeader'>,
    configuredCorsOrigins: string[],
    deps?: SessionCookieVerificationDeps
  ) => ReturnType<typeof verifySessionCookieForRequest>;
  lookupSchoolId?: (targetUid: string) => Promise<string | undefined>;
  configuredCorsOrigins?: string[];
}

export function createRequireAuth(deps: RequireAuthDeps = {}) {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    let decodedToken: DecodedIdToken;

    if (typeof authHeader === 'string' && authHeader.length > 0) {
      if (!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: Missing or invalid authorization token.' });
      }
      const token = authHeader.slice('Bearer '.length).trim();
      if (!token) {
        return res.status(401).json({ error: 'Unauthorized: Empty authorization token.' });
      }
      try {
        const verifyBearer = deps.verifyBearerTokenFn || ((t: string) => adminAuth.verifyIdToken(t));
        decodedToken = await verifyBearer(token);
      } catch (error) {
        console.error('Error verifying Firebase ID token in requireAuth:', error);
        return res.status(401).json({ error: 'Unauthorized: Invalid or expired token.' });
      }
    } else {
      const configuredOrigins = deps.configuredCorsOrigins || getConfiguredCorsOrigins();
      const verifyCookie = deps.verifySessionCookieFn || verifySessionCookieForRequest;
      const cookieResult = await verifyCookie(req, res, configuredOrigins);

      if (!cookieResult.ok) {
        if (cookieResult.reason === 'csrf') {
          return res.status(403).json({ error: 'Forbidden: Invalid session request origin.' });
        }
        return res.status(401).json({ error: 'Unauthorized: Missing or invalid authentication session.' });
      }
      decodedToken = cookieResult.decodedToken;
    }

    req.user = decodedToken;

    const normalizedEmail = (decodedToken.email || '').trim().toLowerCase();
    const isVerifiedOwner = Boolean(
      normalizedEmail === 'lab.education.dz@gmail.com' && decodedToken.email_verified === true
    );
    req.isOwner = isVerifiedOwner;
    req.isAdmin = Boolean(decodedToken.admin === true || isVerifiedOwner);

    const headerSchoolId = req.headers['x-school-id'] ? String(req.headers['x-school-id']) : undefined;

    try {
      req.schoolId = await resolveVerifiedSchoolId(
        decodedToken.uid,
        headerSchoolId,
        req.isAdmin,
        deps.lookupSchoolId
      );
    } catch (mismatchErr: unknown) {
      const message =
        mismatchErr instanceof Error ? mismatchErr.message : 'Forbidden: Access to this school is denied.';
      return res.status(403).json({ error: message });
    }

    next();
  };
}

export const requireAuth = createRequireAuth();
