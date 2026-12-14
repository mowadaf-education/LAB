import { initializeApp } from 'firebase/app';
import { initializeRecaptchaConfig, onIdTokenChanged } from 'firebase/auth';
import { initializeAppCheck, ReCaptchaEnterpriseProvider, type AppCheck } from 'firebase/app-check';
import { initializeFirestore, persistentLocalCache, getFirestore, doc, getDoc, getDocFromServer, collection, setLogLevel } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';
import { getFunctions } from 'firebase/functions';
import firebaseConfig from '../firebase-applet-config.json';
import {
  awaitFraudDefenseSafely,
  resolveAppCheckSiteKey,
  resolveRecaptchaSiteKey,
} from './utils/fraudDefense';
import {
  ensureAuthPersistenceConfigured,
  getKeepSignedInPreference,
  initializePersistentAuth,
  syncServerSessionCookie,
} from './utils/authPersistence';

// ── Logger داخلي لـ firebase.ts (يتجنب الاستيراد الدائري من loggingService) ──
const _isDev = import.meta.env.DEV;
const fbLog   = (...a: unknown[]) => { if (_isDev) console.log(...a); };
const fbWarn  = (...a: unknown[]) => { if (_isDev) console.warn(...a); };
const fbError = (...a: unknown[]) => { if (_isDev) console.error(...a); };
// ──────────────────────────────────────────────────────────────────────────


// Initialize Firebase SDK
const app = initializeApp(firebaseConfig);

export const recaptchaSiteKey = resolveRecaptchaSiteKey({
  envSiteKey: import.meta.env.VITE_RECAPTCHA_SITE_KEY,
  configSiteKey: (firebaseConfig as { recaptchaSiteKey?: string }).recaptchaSiteKey,
});

export const appCheckSiteKey = resolveAppCheckSiteKey({
  envAppCheckSiteKey: import.meta.env.VITE_FIREBASE_APP_CHECK_SITE_KEY,
  envRecaptchaSiteKey: import.meta.env.VITE_RECAPTCHA_SITE_KEY,
  configSiteKey: (firebaseConfig as { recaptchaSiteKey?: string }).recaptchaSiteKey,
});

export let appCheck: AppCheck | null = null;

function configureAppCheckDebugModeFromEnv(): void {
  if (typeof window === 'undefined') return;
  const rawDebug = import.meta.env.VITE_FIREBASE_APP_CHECK_DEBUG_TOKEN;
  if (typeof rawDebug !== 'string' || !rawDebug.trim()) return;
  const trimmed = rawDebug.trim();
  (globalThis as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string }).FIREBASE_APPCHECK_DEBUG_TOKEN =
    trimmed.toLowerCase() === 'true' ? true : trimmed;
}

function initAppCheckOnce(): AppCheck | null {
  if (typeof window === 'undefined' || !appCheckSiteKey) return null;
  if (appCheck) return appCheck;
  try {
    configureAppCheckDebugModeFromEnv();
    appCheck = initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(appCheckSiteKey),
      isTokenAutoRefreshEnabled: true,
    });
    fbLog('[Firebase App Check] Initialized with ReCaptchaEnterpriseProvider.');
    return appCheck;
  } catch (err: any) {
    fbWarn('[Firebase App Check] Initialization notice:', err?.code || err?.message || err);
    return null;
  }
}

// App Check is initialized right after preloadEnterpriseRecaptchaScript resolves
// so grecaptcha.enterprise already has ?render=<siteKey> loaded for Auth Fraud Defense.

export const functions = getFunctions(app);

// Initialize Firestore with explicit database ID from config if present
const databaseId = (firebaseConfig as any).firestoreDatabaseId || '(default)';
fbLog('[Firebase Info] Project ID:', firebaseConfig.projectId);
fbLog('[Firebase Info] Database ID:', databaseId);

let dbInstance;
try {
  dbInstance = initializeFirestore(app, {
    localCache: persistentLocalCache()
  }, databaseId);
  fbLog('[Firebase Info] Initialized Firestore explicitly with DB ID:', databaseId);
} catch (e: any) {
  if (e.message.includes('already been initialized')) {
    dbInstance = getFirestore(app, databaseId);
  } else {
    throw e;
  }
}
export const db = dbInstance;

// Initialize Analytics gracefully
export const analytics = (() => {
  if (typeof window === 'undefined') return null;
  try {
    // Only attempt to initialize if measurementId is present
    if (firebaseConfig.measurementId) {
      return getAnalytics(app);
    }
    return null;
  } catch (error) {
    fbWarn('Firebase Analytics failed to initialize:', error);
    return null;
  }
})();

// Suppress Firestore offline warnings which are completely normal for a PWA
setLogLevel('silent');

export const auth = initializePersistentAuth(app);

export const authPersistenceReady: Promise<void> =
  typeof window !== 'undefined'
    ? ensureAuthPersistenceConfigured(auth)
    : Promise.resolve();

if (typeof window !== 'undefined') {
  void authPersistenceReady.then(() => {
    onIdTokenChanged(auth, (currentUser) => {
      if (currentUser && getKeepSignedInPreference()) {
        void syncServerSessionCookie(currentUser);
      }
    });
  });
}

async function preloadEnterpriseRecaptchaScript(siteKey: string, timeoutMs: number = 3500): Promise<void> {
  if (typeof window === 'undefined' || !siteKey) return;
  const g = (window as unknown as { grecaptcha?: { enterprise?: unknown } }).grecaptcha;
  if (g?.enterprise) return;

  const expectedSrc = `https://www.google.com/recaptcha/enterprise.js?render=${encodeURIComponent(siteKey)}`;
  const existing = Array.from(document.querySelectorAll('script')).find(
    (s) => s.src && s.src.includes(`recaptcha/enterprise.js?render=${encodeURIComponent(siteKey)}`)
  );
  if (existing) {
    await new Promise<void>((resolve) => {
      if ((window as unknown as { grecaptcha?: { enterprise?: unknown } }).grecaptcha?.enterprise) {
        resolve();
        return;
      }
      const timer = window.setTimeout(resolve, timeoutMs);
      existing.addEventListener('load', () => {
        window.clearTimeout(timer);
        resolve();
      }, { once: true });
      existing.addEventListener('error', () => {
        window.clearTimeout(timer);
        resolve();
      }, { once: true });
    });
    return;
  }

  await new Promise<void>((resolve) => {
    const script = document.createElement('script');
    script.src = expectedSrc;
    script.async = true;
    const timer = window.setTimeout(resolve, timeoutMs);
    script.onload = () => {
      window.clearTimeout(timer);
      resolve();
    };
    script.onerror = () => {
      window.clearTimeout(timer);
      resolve();
    };
    document.head.appendChild(script);
  });
}

// Pre-load Identity Platform Fraud Defense without overriding auth persistence hierarchy
export const fraudDefenseReady: Promise<boolean> =
  typeof window !== 'undefined'
    ? (async () => {
        try {
          const siteKeyToPreload = appCheckSiteKey || recaptchaSiteKey;
          if (siteKeyToPreload) {
            await preloadEnterpriseRecaptchaScript(siteKeyToPreload);
            initAppCheckOnce();
          }
          await initializeRecaptchaConfig(auth);
          fbLog(
            '[Firebase Fraud Defense] Identity Platform reCAPTCHA config initialized.',
            recaptchaSiteKey ? `SiteKey=${recaptchaSiteKey.slice(0, 10)}...` : 'Project default'
          );
          return true;
        } catch (err: any) {
          fbWarn(
            '[Firebase Fraud Defense] reCAPTCHA config initialization skipped/deferred:',
            err?.code || err?.message || err
          );
          return false;
        }
      })()
    : Promise.resolve(false);

export async function ensureFraudDefenseInitialized(): Promise<boolean> {
  return awaitFraudDefenseSafely(fraudDefenseReady, 4500);
}

export const storage = getStorage(app);

export const PROJECT_OWNER_EMAIL = 'lab.education.dz@gmail.com';

export function isProjectOwner(user: any): boolean {
  if (!user || !user.email) return false;
  return String(user.email).trim().toLowerCase() === PROJECT_OWNER_EMAIL && user.emailVerified === true;
}

export async function checkIsAdmin(user: any): Promise<boolean> {
  if (!user) return false;
  try {
    // 0. Project owner (verified primary administrator email)
    if (isProjectOwner(user)) {
      return true;
    }

    // 1. Primary server-set custom claims check (authoritative)
    const idTokenResult = await user.getIdTokenResult(true);
    if (idTokenResult?.claims?.admin === true) {
      return true;
    }

    // 2. Trusted server-protected admin document check (/admins/{uid})
    // Regular users have write: if false; on /admins
    const adminDocRef = doc(db, 'admins', user.uid);
    const adminSnap = await getDoc(adminDocRef);
    if (adminSnap.exists() && adminSnap.data()?.active === true) {
      return true;
    }

    return false;
  } catch (error) {
    fbError("Error verifying server admin authorization:", error);
    return false;
  }
}

/**
 * Performs a connectivity test to Firestore with retries.
 * Required per instruction 8: "When the application initially boots, call getFromServer to test the connection."
 */
export async function testFirestoreConnection(retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const testDoc = doc(db, '_connection_test_', 'connectivity_check');
      await getDocFromServer(testDoc);
      fbLog(`Firebase: Connection test passed (attempt ${i + 1}).`);
      return true;
    } catch (error: any) {
      fbWarn(`Firebase: Connection test attempt ${i + 1} failed:`, error.message);
      
      // If we are reaching the server but blocked by rules, we are connected!
      const errStr = (error.message || '').toLowerCase();
      const errCode = (error.code || '').toLowerCase();
      
      if (errCode === 'permission-denied' || 
          errStr.includes('permission') || 
          errStr.includes('missing or insufficient') ||
          errCode === 'unauthenticated' ||
          errCode === 'failed-precondition' ) {
        fbLog(`Firebase: Connection test passed via permission denial (server reached).`);
        return true;
      }

      // If we are on the last attempt and it failed
      if (i === retries - 1) {
        const databaseId = (db as any)._databaseId?.database || 'Unknown';
        fbError('Firebase: All connection attempts failed.');
        if (error.message.includes('the client is offline')) {
          fbError(`CRITICAL: Connection timed out or database not found. Target Database: "${databaseId}".`);
          fbError("Please verify that this Database ID exists in your Firebase Console (Enterprise Edition).");
        }
        return false;
      }
      
      // Wait before next retry (1s, 2s, 4s...)
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
    }
  }
  return false;
}

/**
 * Gets a user-scoped collection reference.
 * Path: schools/{schoolId}/{collectionName}
 */
export const getUserCollection = (schoolId?: string | null, collectionName: string = 'reports') => {
  const safeCollectionName = collectionName || 'reports';
  const effectiveSchoolId = (schoolId && schoolId !== 'school_001' && schoolId.trim() !== '')
    ? schoolId.trim()
    : (auth.currentUser
        ? auth.currentUser.uid
        : (() => {
            try {
              return (typeof localStorage !== 'undefined' && localStorage.getItem('algeria_lab_school_id')) || 'default_school';
            } catch {
              return 'default_school';
            }
          })());
  const path = `schools/${effectiveSchoolId}/${safeCollectionName}`;
  fbLog(`DEBUG: Getting collection at path: ${path}`);
  return collection(db, 'schools', effectiveSchoolId, safeCollectionName);
};



export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const currentUid = auth.currentUser?.uid;
  
  fbError("DEBUG FLOG: handleFirestoreError called.", { 
    operationType, 
    path, 
    currentUid, 
    errorMessage 
  });

  if (errorMessage.includes('auth/unauthorized-domain')) {
    const domainMsg = "نطاق هذا الموقع غير مصرح به في إعدادات Firebase. يرجى إضافة النطاقات التالية إلى Authorized Domains في Firebase Console:";
    const domains = Array.from(
      new Set([
        typeof window !== 'undefined' ? window.location.hostname : '',
        firebaseConfig.authDomain || `${firebaseConfig.projectId}.firebaseapp.com`,
      ].filter(Boolean))
    ).join(', ');
    
    throw new Error(JSON.stringify({
      error: domainMsg,
      domains: domains,
      code: 'auth/unauthorized-domain',
      operationType,
      path
    }));
  }

  if (errorMessage.includes('the client is offline') || errorMessage.includes('Failed to get document from cache')) {
    const offlineMsg = "أنت في وضع عدم الاتصال (Offline). يتم استخدام البيانات المحفوظة محلياً، وسيتم المزامنة تلقائياً عند عودة الاتصال.";
    fbLog(offlineMsg);
    
    // We still throw an error so the calling function knows the operation couldn't fully complete via network (if it was forcing network), 
    // but with a friendly message instead of a scary configuration warning.
    throw new Error(JSON.stringify({
      error: offlineMsg,
      isOffline: true,
      operationType,
      path,
      originalError: errorMessage
    }));
  }

  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  fbError('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default app;
