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
  setPersistence,
  signOut,
} from 'firebase/auth';
import {
  resolveExpressApiUrl,
  shouldAttemptConfiguredExpressApi,
} from './aiEndpointUtils';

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

export interface ServerSessionUserJson {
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
  [key: string]: unknown;
}

export interface SessionSyncDeps {
  fetchFn?: typeof fetch;
  hostname?: string;
  apiBaseUrl?: string | null;
  timeoutMs?: number;
}

const serverCookieMemoryCache = new Map<string, ServerSessionUserJson>();
let lastSyncedSessionKey: string | null = null;
let inFlightSessionSync: { key: string; promise: Promise<boolean> } | null = null;

function resolveRuntimeHostname(override?: string): string {
  if (typeof override === 'string') return override;
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return window.location.hostname;
  }
  return '';
}

function isValidServerSessionUserJson(value: unknown): value is ServerSessionUserJson {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<ServerSessionUserJson>;
  const stm = candidate.stsTokenManager as
    | { refreshToken?: unknown; accessToken?: unknown; expirationTime?: unknown }
    | undefined;
  return (
    typeof candidate.uid === 'string' &&
    candidate.uid.trim().length > 0 &&
    typeof candidate.emailVerified === 'boolean' &&
    typeof candidate.isAnonymous === 'boolean' &&
    Boolean(stm) &&
    typeof stm?.refreshToken === 'string' &&
    stm.refreshToken.trim().length > 0 &&
    typeof stm?.accessToken === 'string' &&
    stm.accessToken.trim().length > 0
  );
}

export async function fetchServerSessionUserJson(
  deps: SessionSyncDeps = {}
): Promise<ServerSessionUserJson | null> {
  const hostname = resolveRuntimeHostname(deps.hostname);
  if (!shouldAttemptConfiguredExpressApi(hostname, deps.apiBaseUrl)) return null;

  const fetchImpl = deps.fetchFn || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
  if (!fetchImpl) return null;

  const controller = new AbortController();
  const timeoutMs = deps.timeoutMs ?? 8000;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(resolveExpressApiUrl('/api/auth/session', deps.apiBaseUrl), {
      method: 'GET',
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    if (!response.ok || !contentType.includes('application/json')) {
      return null;
    }

    const payload = (await response.json().catch(() => null)) as {
      authenticated?: unknown;
      authUserJson?: unknown;
    } | null;

    if (!payload || payload.authenticated !== true || !isValidServerSessionUserJson(payload.authUserJson)) {
      return null;
    }

    return payload.authUserJson;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function postServerSessionToken(
  uid: string,
  idToken: string,
  refreshToken: string,
  isAnonymous: boolean,
  deps: SessionSyncDeps = {}
): Promise<boolean> {
  const hostname = resolveRuntimeHostname(deps.hostname);
  if (!shouldAttemptConfiguredExpressApi(hostname, deps.apiBaseUrl)) return false;

  const fetchImpl = deps.fetchFn || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
  if (!fetchImpl || !uid || !idToken || !refreshToken) return false;

  const syncKey = `${uid}:${refreshToken}`;
  if (lastSyncedSessionKey === syncKey) {
    return true;
  }
  if (inFlightSessionSync && inFlightSessionSync.key === syncKey) {
    return inFlightSessionSync.promise;
  }

  const syncPromise = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), deps.timeoutMs ?? 8000);
    try {
      const response = await fetchImpl(resolveExpressApiUrl('/api/auth/session', deps.apiBaseUrl), {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          refreshToken,
          isAnonymous,
        }),
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.includes('application/json')) {
        lastSyncedSessionKey = syncKey;
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
      if (inFlightSessionSync?.key === syncKey) {
        inFlightSessionSync = null;
      }
    }
  })();

  inFlightSessionSync = { key: syncKey, promise: syncPromise };
  return syncPromise;
}

export async function syncServerSessionCookie(
  user: User | null | undefined,
  deps: SessionSyncDeps = {}
): Promise<boolean> {
  if (!user) return false;
  try {
    const userJson = typeof user.toJSON === 'function' ? (user.toJSON() as Record<string, unknown>) : null;
    const stm = userJson?.stsTokenManager as { refreshToken?: unknown } | undefined;
    const refreshToken =
      (typeof user.refreshToken === 'string' && user.refreshToken.trim()) ||
      (typeof stm?.refreshToken === 'string' && stm.refreshToken.trim()) ||
      '';
    if (!refreshToken) return false;

    const idToken = await user.getIdToken();
    if (!idToken) return false;

    return await postServerSessionToken(
      user.uid,
      idToken,
      refreshToken,
      Boolean(user.isAnonymous),
      deps
    );
  } catch {
    return false;
  }
}

export async function clearServerSessionCookie(deps: SessionSyncDeps = {}): Promise<void> {
  lastSyncedSessionKey = null;
  inFlightSessionSync = null;
  serverCookieMemoryCache.clear();

  const hostname = resolveRuntimeHostname(deps.hostname);
  if (!shouldAttemptConfiguredExpressApi(hostname, deps.apiBaseUrl)) return;

  const fetchImpl = deps.fetchFn || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
  if (!fetchImpl) return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), deps.timeoutMs ?? 5000);

  try {
    await fetchImpl(resolveExpressApiUrl('/api/auth/session', deps.apiBaseUrl), {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
      },
      signal: controller.signal,
    });
  } catch {
    // Ignore network errors during explicit logout cleanup
  } finally {
    clearTimeout(timer);
  }
}

export async function signOutWithSessionCleanup(
  authInstance: Auth,
  deps: SessionSyncDeps = {}
): Promise<void> {
  await clearServerSessionCookie(deps);
  await signOut(authInstance);
}

/**
 * Custom Firebase Auth Persistence adapter backed by an encrypted HttpOnly, Secure,
 * SameSite=None, Partitioned server session cookie (/api/auth/session).
 * Acts as a resilient fallback whenever IndexedDB / Web Storage are blocked,
 * quota-exhausted, or wiped across reloads inside embedded iframes.
 */
export class ServerCookiePersistence {
  static type = 'LOCAL' as const;
  readonly type = 'LOCAL' as const;
  readonly _shouldAllowMigration = true;

  async _isAvailable(): Promise<boolean> {
    if (typeof window === 'undefined' || typeof fetch !== 'function') {
      return false;
    }
    return shouldAttemptConfiguredExpressApi(window.location?.hostname || '');
  }

  async _get(key: string): Promise<ServerSessionUserJson | null> {
    const cached = serverCookieMemoryCache.get(key);
    if (cached) {
      return cached;
    }

    const restored = await fetchServerSessionUserJson();
    if (restored) {
      serverCookieMemoryCache.set(key, restored);
      return restored;
    }
    return null;
  }

  async _set(key: string, value: unknown): Promise<void> {
    if (!isValidServerSessionUserJson(value)) return;
    serverCookieMemoryCache.set(key, value);
    void postServerSessionToken(
      value.uid,
      value.stsTokenManager.accessToken,
      value.stsTokenManager.refreshToken,
      Boolean(value.isAnonymous)
    );
  }

  async _remove(key: string): Promise<void> {
    // Only drop local in-memory cache here so Firebase startup migration between
    // persistences never deletes the HttpOnly cookie; explicit logout uses clearServerSessionCookie().
    serverCookieMemoryCache.delete(key);
  }

  _addListener(_key: string, _listener: unknown): void {
    // No cross-tab listener needed for server cookie fallback
  }

  _removeListener(_key: string, _listener: unknown): void {
    // No cross-tab listener needed for server cookie fallback
  }
}

export interface AuthPersistenceCandidates {
  indexedDB?: Persistence | null;
  local?: Persistence | null;
  session?: Persistence | null;
  serverCookie?: Persistence | null;
  memory?: Persistence | null;
}

export function getDefaultAuthPersistenceCandidates(): AuthPersistenceCandidates {
  return {
    indexedDB: indexedDBLocalPersistence,
    local: browserLocalPersistence,
    session: browserSessionPersistence,
    serverCookie: ServerCookiePersistence as unknown as Persistence,
    memory: inMemoryPersistence,
  };
}

/**
 * Builds an ordered, deduplicated Firebase Auth persistence hierarchy:
 * 1. IndexedDB (immune to 5MB localStorage quota & persists across reloads/restarts)
 * 2. localStorage (browserLocalPersistence fallback if IndexedDB is unavailable)
 * 3. sessionStorage (survives page reloads/refreshes in restricted iframes/private tabs)
 * 4. Server HttpOnly cookie fallback (persists across reloads even when browser storage fails)
 * 5. in-memory (final graceful fallback)
 */
export function buildAuthPersistenceHierarchy(
  candidates: AuthPersistenceCandidates = getDefaultAuthPersistenceCandidates()
): Persistence[] {
  const ordered = [
    candidates.indexedDB,
    candidates.local,
    candidates.session,
    candidates.serverCookie,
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
  app?: unknown;
  setPersistence?: (persistence: Persistence) => Promise<void>;
}

export interface ConfigureAuthPersistenceDeps {
  setPersistenceFn?: typeof setPersistence;
  isIndexedDbSupportedFn?: () => boolean;
  primaryPersistence?: Persistence;
  fallbackPersistences?: Persistence[];
}

const configuredAuthPersistenceMap = new WeakMap<object, Promise<void>>();

function isIndexedDbSupported(): boolean {
  if (typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined') {
    return true;
  }
  return typeof indexedDB !== 'undefined';
}

function canConfigurePersistence(authInstance: AuthStateReadyCapable | Auth): boolean {
  const candidate = authInstance as { app?: unknown; setPersistence?: unknown } | null;
  return Boolean(
    candidate &&
      (typeof candidate.setPersistence === 'function' || typeof candidate.app === 'object')
  );
}

/**
 * Explicitly configures Firebase Auth persistence with `indexedDBLocalPersistence`
 * (gracefully falling back to local/session storage only if IndexedDB is blocked),
 * returning a shared memoized promise per Auth instance so it completes before any
 * `onAuthStateChanged` / `onIdTokenChanged` observers are attached.
 */
export function ensureAuthPersistenceConfigured(
  authInstance: AuthStateReadyCapable | Auth,
  deps: ConfigureAuthPersistenceDeps = {}
): Promise<void> {
  const hasCustomDeps = Boolean(
    deps.setPersistenceFn ||
      deps.isIndexedDbSupportedFn ||
      deps.primaryPersistence ||
      deps.fallbackPersistences
  );

  if (!hasCustomDeps) {
    const existing = configuredAuthPersistenceMap.get(authInstance as object);
    if (existing) return existing;
  }

  const run = async (): Promise<void> => {
    if (!deps.setPersistenceFn && !canConfigurePersistence(authInstance)) {
      return;
    }

    const applyPersistence = deps.setPersistenceFn || setPersistence;
    const primary = deps.primaryPersistence || indexedDBLocalPersistence;
    const fallbacks = deps.fallbackPersistences || [
      browserLocalPersistence,
      browserSessionPersistence,
    ];
    const checkIdb = deps.isIndexedDbSupportedFn || isIndexedDbSupported;

    const candidates = checkIdb() ? [primary, ...fallbacks] : [...fallbacks, primary];

    for (const candidate of candidates) {
      try {
        await applyPersistence(authInstance as Auth, candidate);
        return;
      } catch {
        // Try next persistence candidate if this browser context blocks storage
      }
    }
  };

  const promise = run();
  if (!hasCustomDeps) {
    configuredAuthPersistenceMap.set(authInstance as object, promise);
  }
  return promise;
}

/**
 * Attaches an `onAuthStateChanged` observer ONLY AFTER `setPersistence` has been
 * configured (and optionally after `authStateReady()` resolves), guarding cleanly
 * against React StrictMode unmount races.
 */
export function attachAuthStateObserver(
  authInstance: Auth,
  callback: (user: User | null) => void,
  options?: {
    persistenceReady?: Promise<void>;
    waitForReady?: boolean;
    onError?: (err: unknown) => void;
    onAuthStateChangedFn?: typeof onAuthStateChanged;
  }
): () => void {
  let disposed = false;
  let unsubscribe: (() => void) | null = null;
  const subscribe = options?.onAuthStateChangedFn || onAuthStateChanged;

  void (async () => {
    try {
      if (options?.persistenceReady) {
        await options.persistenceReady;
      } else {
        await ensureAuthPersistenceConfigured(authInstance);
      }
      if (options?.waitForReady && typeof authInstance.authStateReady === 'function') {
        await authInstance.authStateReady();
      }
    } catch (err) {
      options?.onError?.(err);
    }
    if (disposed) return;
    unsubscribe = subscribe(authInstance, callback);
  })();

  return () => {
    disposed = true;
    unsubscribe?.();
  };
}

/**
 * Waits until persistence is configured and Firebase Auth has finished hydrating
 * persisted credentials via `authStateReady()` before allowing routes or storage
 * cleanup logic to treat a null user as signed out.
 */
export async function waitForAuthStateReady(
  authInstance: AuthStateReadyCapable | Auth
): Promise<User | null> {
  await ensureAuthPersistenceConfigured(authInstance);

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

export function resetServerCookieSessionCacheForTest(): void {
  lastSyncedSessionKey = null;
  inFlightSessionSync = null;
  serverCookieMemoryCache.clear();
}
