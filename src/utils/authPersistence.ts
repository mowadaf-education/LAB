import type { FirebaseApp } from 'firebase/app';
import {
  type Auth,
  type Persistence,
  type PopupRedirectResolver,
  type User,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  getAuth,
  inMemoryPersistence,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
} from 'firebase/auth';

export interface StorageProbeTarget {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const PROBE_KEY = '__mekhbari_auth_storage_probe__';

/**
 * Verifies whether a Web Storage target (localStorage / sessionStorage) can read,
 * write, and delete keys without throwing SecurityError or QuotaExceededError.
 */
export function probeStorageWritable(storage: StorageProbeTarget | null | undefined): boolean {
  if (!storage) return false;
  try {
    const marker = String(Date.now());
    storage.setItem(PROBE_KEY, marker);
    const readBack = storage.getItem(PROBE_KEY);
    storage.removeItem(PROBE_KEY);
    return readBack === marker;
  } catch {
    try {
      storage.removeItem(PROBE_KEY);
    } catch {
      // Ignore cleanup errors
    }
    return false;
  }
}

export interface AuthPersistenceCandidates {
  indexedDB?: Persistence | null;
  local?: Persistence | null;
  session?: Persistence | null;
  memory?: Persistence | null;
}

/**
 * Builds an ordered, deduplicated Firebase Auth persistence hierarchy:
 * 1. IndexedDB (immune to 5MB localStorage quota & persists across reloads/restarts)
 * 2. localStorage (browserLocalPersistence fallback if IndexedDB is unavailable)
 * 3. sessionStorage (survives page reloads/refreshes in restricted iframes/private tabs)
 * 4. in-memory (final graceful fallback)
 */
export function buildAuthPersistenceHierarchy(
  candidates: AuthPersistenceCandidates = {
    indexedDB: indexedDBLocalPersistence,
    local: browserLocalPersistence,
    session: browserSessionPersistence,
    memory: inMemoryPersistence,
  }
): Persistence[] {
  const ordered = [
    candidates.indexedDB,
    candidates.local,
    candidates.session,
    candidates.memory,
  ].filter((item): item is Persistence => Boolean(item));

  const seen = new Set<Persistence>();
  const result: Persistence[] = [];
  for (const item of ordered) {
    if (!seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

export interface InitializePersistentAuthDeps {
  initializeAuthFn?: typeof initializeAuth;
  getAuthFn?: typeof getAuth;
  persistenceHierarchy?: Persistence[];
  popupRedirectResolver?: PopupRedirectResolver;
}

/**
 * Initializes Firebase Auth synchronously with the multi-layer persistence hierarchy.
 * Avoids calling `getAuth()` followed by async `setPersistence(browserLocalPersistence)`,
 * which caused boot-time migration ping-pong and wiped IndexedDB sessions whenever
 * localStorage was quota-full or restricted in embedded previews.
 */
export function initializePersistentAuth(
  app: FirebaseApp,
  deps: InitializePersistentAuthDeps = {}
): Auth {
  const initFn = deps.initializeAuthFn || initializeAuth;
  const fallbackGetAuth = deps.getAuthFn || getAuth;
  const persistence = deps.persistenceHierarchy || buildAuthPersistenceHierarchy();
  const popupRedirectResolver = deps.popupRedirectResolver ?? browserPopupRedirectResolver;

  try {
    return initFn(app, {
      persistence,
      popupRedirectResolver,
    });
  } catch (err: any) {
    const code = String(err?.code || '').toLowerCase();
    const msg = String(err?.message || '').toLowerCase();
    if (code === 'auth/already-initialized' || msg.includes('already-initialized')) {
      return fallbackGetAuth(app);
    }
    throw err;
  }
}

export interface AuthStateReadyCapable {
  currentUser: User | null;
  authStateReady?: () => Promise<void>;
}

/**
 * Waits until Firebase Auth has finished hydrating persisted credentials before
 * allowing routes or storage cleanup logic to treat a null user as signed out.
 */
export async function waitForAuthStateReady(
  authInstance: AuthStateReadyCapable | Auth
): Promise<User | null> {
  if (typeof authInstance.authStateReady === 'function') {
    await authInstance.authStateReady();
    return authInstance.currentUser ?? null;
  }

  return new Promise<User | null>((resolve) => {
    let settled = false;
    const unsub = onAuthStateChanged(
      authInstance as Auth,
      (user) => {
        if (settled) return;
        settled = true;
        unsub();
        resolve(user);
      },
      () => {
        if (settled) return;
        settled = true;
        unsub();
        resolve(authInstance.currentUser ?? null);
      }
    );
  });
}
