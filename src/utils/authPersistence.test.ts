import test from 'node:test';
import assert from 'node:assert/strict';
import type { FirebaseApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  inMemoryPersistence,
  indexedDBLocalPersistence,
  type Auth,
  type Persistence,
  type PopupRedirectResolver,
  type User,
} from 'firebase/auth';
import {
  ServerCookiePersistence,
  applyKeepSignedInPersistence,
  attachAuthStateObserver,
  buildAuthPersistenceHierarchy,
  clearServerSessionCookie,
  ensureAuthPersistenceConfigured,
  getKeepSignedInPreference,
  initializePersistentAuth,
  probeStorageWritable,
  requestIframeStorageAccessSafely,
  resetServerCookieSessionCacheForTest,
  setKeepSignedInPreference,
  syncServerSessionCookie,
  waitForAuthStateReady,
  type ServerSessionUserJson,
  type StorageProbeTarget,
} from './authPersistence';

function createStubPersistence(label: string): Persistence {
  return { type: label as Persistence['type'] };
}

test('probeStorageWritable verifies read/write/remove round-trip and cleans up probe key', () => {
  const store = new Map<string, string>();
  const workingStorage: StorageProbeTarget = {
    getItem: (k) => (store.has(k) ? store.get(k)! : null),
    setItem: (k, v) => {
      store.set(k, v);
    },
    removeItem: (k) => {
      store.delete(k);
    },
  };

  assert.equal(probeStorageWritable(workingStorage), true);
  assert.equal(store.size, 0);
  assert.equal(probeStorageWritable(null), false);
});

test('probeStorageWritable returns false cleanly when storage throws QuotaExceededError or SecurityError', () => {
  const quotaThrowingStorage: StorageProbeTarget = {
    getItem: () => null,
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
    removeItem: () => {},
  };

  assert.equal(probeStorageWritable(quotaThrowingStorage), false);
});

test('buildAuthPersistenceHierarchy orders IndexedDB -> local -> session -> serverCookie -> memory and deduplicates', () => {
  const idb = createStubPersistence('LOCAL_IDB');
  const local = createStubPersistence('LOCAL');
  const session = createStubPersistence('SESSION');
  const serverCookie = createStubPersistence('LOCAL_COOKIE');
  const memory = createStubPersistence('NONE');

  const hierarchy = buildAuthPersistenceHierarchy({
    indexedDB: idb,
    local,
    session,
    serverCookie,
    memory,
  });

  assert.deepEqual(hierarchy, [idb, local, session, serverCookie, memory]);

  const deduped = buildAuthPersistenceHierarchy({
    indexedDB: idb,
    local: idb,
    session: null,
    serverCookie: null,
    memory,
  });
  assert.deepEqual(deduped, [idb, memory]);
});

test('initializePersistentAuth calls initializeAuth once with ordered persistence hierarchy and popupRedirectResolver', () => {
  const fakeApp = { name: '[DEFAULT]' } as unknown as FirebaseApp;
  const fakeAuth = { name: 'fake-auth' } as any;
  const p1 = createStubPersistence('LOCAL');
  const p2 = createStubPersistence('SESSION');
  const resolver = { name: 'resolver' } as unknown as PopupRedirectResolver;

  let capturedArgs: any = null;
  const auth = initializePersistentAuth(fakeApp, {
    persistenceHierarchy: [p1, p2],
    popupRedirectResolver: resolver,
    initializeAuthFn: ((app: FirebaseApp, deps: any) => {
      capturedArgs = { app, deps };
      return fakeAuth;
    }) as any,
  });

  assert.equal(auth, fakeAuth);
  assert.equal(capturedArgs.app, fakeApp);
  assert.deepEqual(capturedArgs.deps.persistence, [p1, p2]);
  assert.equal(capturedArgs.deps.popupRedirectResolver, resolver);
});

test('initializePersistentAuth falls back to getAuth when auth/already-initialized is thrown', () => {
  const fakeApp = { name: '[DEFAULT]' } as unknown as FirebaseApp;
  const existingAuth = { name: 'existing-auth' } as any;

  const auth = initializePersistentAuth(fakeApp, {
    initializeAuthFn: (() => {
      const err: any = new Error('Firebase: Error (auth/already-initialized).');
      err.code = 'auth/already-initialized';
      throw err;
    }) as any,
    getAuthFn: (() => existingAuth) as any,
  });

  assert.equal(auth, existingAuth);
});

test('initializePersistentAuth rethrows unexpected initialization errors', () => {
  const fakeApp = { name: '[DEFAULT]' } as unknown as FirebaseApp;

  assert.throws(() => {
    initializePersistentAuth(fakeApp, {
      initializeAuthFn: (() => {
        throw new Error('Unexpected initialization failure');
      }) as any,
    });
  }, /Unexpected initialization failure/);
});

test('waitForAuthStateReady awaits authStateReady() before resolving restored currentUser', async () => {
  const restoredUser = { uid: 'user-restored-1' } as any;
  const mockAuth = {
    currentUser: null as any,
    authStateReady: async () => {
      await Promise.resolve();
      mockAuth.currentUser = restoredUser;
    },
  };

  const user = await waitForAuthStateReady(mockAuth);
  assert.equal(user, restoredUser);
});

test('ServerCookiePersistence restores session via /api/auth/session and _remove preserves the server cookie', async () => {
  resetServerCookieSessionCacheForTest();
  const originalWindow = (globalThis as any).window;
  const originalFetch = globalThis.fetch;

  const calls: Array<{ url: string; method: string }> = [];
  const sampleSession: ServerSessionUserJson = {
    uid: 'user-cookie-1',
    email: 'lab@example.dz',
    emailVerified: true,
    isAnonymous: false,
    apiKey: 'web-api-key',
    appName: '[DEFAULT]',
    stsTokenManager: {
      refreshToken: 'refresh-1',
      accessToken: 'access-1',
      expirationTime: Date.now() + 3600_000,
    },
  };

  (globalThis as any).window = { location: { hostname: 'localhost' } };
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method || 'GET';
    calls.push({ url, method });
    if (method === 'GET') {
      return new Response(
        JSON.stringify({ authenticated: true, authUserJson: sampleSession }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      );
    }
    return new Response(
      JSON.stringify({ ok: true }),
      { status: 200, headers: { 'content-type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    const persistence = new ServerCookiePersistence();
    assert.equal(await persistence._isAvailable(), true);

    const restored = await persistence._get('firebase:authUser:key:[DEFAULT]');
    assert.deepEqual(restored, sampleSession);
    assert.equal(calls.filter((c) => c.method === 'GET').length, 1);

    // Subsequent _get hits memory cache without duplicate network call
    const cached = await persistence._get('firebase:authUser:key:[DEFAULT]');
    assert.deepEqual(cached, sampleSession);
    assert.equal(calls.filter((c) => c.method === 'GET').length, 1);

    // Firebase migration _remove must NOT call DELETE /api/auth/session
    await persistence._remove('firebase:authUser:key:[DEFAULT]');
    assert.equal(calls.filter((c) => c.method === 'DELETE').length, 0);

    // Explicit logout clears server session cookie via DELETE /api/auth/session
    await clearServerSessionCookie({ hostname: 'localhost' });
    assert.equal(calls.filter((c) => c.method === 'DELETE').length, 1);
  } finally {
    resetServerCookieSessionCacheForTest();
    (globalThis as any).window = originalWindow;
    globalThis.fetch = originalFetch;
  }
});

test('syncServerSessionCookie deduplicates redundant cookie writes for the same refresh token', async () => {
  resetServerCookieSessionCacheForTest();
  let postCount = 0;

  const mockFetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'POST') {
      postCount += 1;
    }
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }) as typeof fetch;

  const mockUser = {
    uid: 'uid-dedupe-1',
    isAnonymous: false,
    refreshToken: 'refresh-dedupe-1',
    getIdToken: async () => 'id-token-dedupe-1',
    toJSON: () => ({ stsTokenManager: { refreshToken: 'refresh-dedupe-1' } }),
  } as any;

  try {
    const first = await syncServerSessionCookie(mockUser, {
      fetchFn: mockFetch,
      hostname: 'localhost',
    });
    const second = await syncServerSessionCookie(mockUser, {
      fetchFn: mockFetch,
      hostname: 'localhost',
    });

    assert.equal(first, true);
    assert.equal(second, true);
    assert.equal(postCount, 1);
  } finally {
    resetServerCookieSessionCacheForTest();
  }
});

test('session cookie sync skips static GitHub Pages host without apiBaseUrl and targets configured remote API when set', async () => {
  resetServerCookieSessionCacheForTest();
  const requestedUrls: string[] = [];

  const mockFetch = (async (input: RequestInfo | URL) => {
    requestedUrls.push(String(input));
    return new Response(
      JSON.stringify({ ok: true, authenticated: false }),
      { status: 200, headers: { 'content-type': 'application/json' } }
    );
  }) as typeof fetch;

  const mockUser = {
    uid: 'uid-gh-1',
    isAnonymous: false,
    refreshToken: 'refresh-gh-1',
    getIdToken: async () => 'id-token-gh-1',
    toJSON: () => ({ stsTokenManager: { refreshToken: 'refresh-gh-1' } }),
  } as any;

  try {
    // Pure static host without VITE_API_BASE_URL: skips /api/auth/session cleanly
    const skippedSync = await syncServerSessionCookie(mockUser, {
      fetchFn: mockFetch,
      hostname: 'mowadaf-education.github.io',
      apiBaseUrl: '',
    });
    assert.equal(skippedSync, false);
    assert.equal(requestedUrls.length, 0);

    // GitHub Pages with configured Cloud Run API base URL: syncs and clears via remote endpoint
    const syncedRemote = await syncServerSessionCookie(mockUser, {
      fetchFn: mockFetch,
      hostname: 'mowadaf-education.github.io',
      apiBaseUrl: 'https://lab-api.europe-west2.run.app/',
    });
    assert.equal(syncedRemote, true);
    await clearServerSessionCookie({
      fetchFn: mockFetch,
      hostname: 'mowadaf-education.github.io',
      apiBaseUrl: 'https://lab-api.europe-west2.run.app/',
    });
    assert.deepEqual(requestedUrls, [
      'https://lab-api.europe-west2.run.app/api/auth/session',
      'https://lab-api.europe-west2.run.app/api/auth/session',
    ]);
  } finally {
    resetServerCookieSessionCacheForTest();
  }
});

test('ensureAuthPersistenceConfigured explicitly sets indexedDBLocalPersistence and falls back when IndexedDB throws', async () => {
  const mockAuth = { currentUser: null } as unknown as Auth;
  const applied: Persistence[] = [];

  await ensureAuthPersistenceConfigured(mockAuth, {
    isIndexedDbSupportedFn: () => true,
    setPersistenceFn: async (_auth, persistence) => {
      applied.push(persistence);
    },
  });

  assert.deepEqual(applied, [indexedDBLocalPersistence]);

  const fallbackApplied: Persistence[] = [];
  await ensureAuthPersistenceConfigured(mockAuth, {
    isIndexedDbSupportedFn: () => true,
    primaryPersistence: indexedDBLocalPersistence,
    fallbackPersistences: [browserLocalPersistence],
    setPersistenceFn: async (_auth, persistence) => {
      fallbackApplied.push(persistence);
      if (persistence === indexedDBLocalPersistence) {
        throw new Error('IndexedDB disabled in private tab');
      }
    },
  });

  assert.deepEqual(fallbackApplied, [indexedDBLocalPersistence, browserLocalPersistence]);
});

test('attachAuthStateObserver waits for persistenceReady and authStateReady() before attaching onAuthStateChanged', async () => {
  const events: string[] = [];
  let releasePersistence!: () => void;
  const persistenceReady = new Promise<void>((resolve) => {
    releasePersistence = () => {
      events.push('setPersistence:indexedDB');
      resolve();
    };
  });

  const mockUser = { uid: 'user-idb-1' } as unknown as User;
  const mockAuthState: {
    currentUser: User | null;
    authStateReady: () => Promise<void>;
  } = {
    currentUser: null,
    authStateReady: async () => {
      events.push('authStateReady:start');
      await Promise.resolve();
      mockAuthState.currentUser = mockUser;
      events.push('authStateReady:done');
    },
  };
  const mockAuth = mockAuthState as unknown as Auth;

  const observedUsers: Array<string | null> = [];
  const unsubscribe = attachAuthStateObserver(
    mockAuth,
    (u) => {
      observedUsers.push(u?.uid ?? null);
    },
    {
      persistenceReady,
      waitForReady: true,
      onAuthStateChangedFn: (_auth, cb) => {
        events.push('observer:attached');
        if (typeof cb === 'function') {
          cb(mockAuth.currentUser);
        }
        return () => {
          events.push('observer:unsubscribed');
        };
      },
    }
  );

  // Observer must NOT be attached while persistence configuration is still pending
  assert.deepEqual(events, []);

  releasePersistence();
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.deepEqual(events, [
    'setPersistence:indexedDB',
    'authStateReady:start',
    'authStateReady:done',
    'observer:attached',
  ]);
  assert.deepEqual(observedUsers, ['user-idb-1']);

  unsubscribe();
  assert.equal(events[events.length - 1], 'observer:unsubscribed');
});

test('attachAuthStateObserver never subscribes if unmounted before persistenceReady resolves', async () => {
  let subscribeCalls = 0;
  let releasePersistence!: () => void;
  const persistenceReady = new Promise<void>((resolve) => {
    releasePersistence = resolve;
  });
  const mockAuth = { currentUser: null } as unknown as Auth;

  const unsubscribe = attachAuthStateObserver(mockAuth, () => {}, {
    persistenceReady,
    onAuthStateChangedFn: () => {
      subscribeCalls += 1;
      return () => {};
    },
  });

  unsubscribe();
  releasePersistence();
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(subscribeCalls, 0);
});

test('getKeepSignedInPreference and setKeepSignedInPreference default to true, persist toggle, and tolerate SecurityError storage', () => {
  resetServerCookieSessionCacheForTest();
  const store = new Map<string, string>();
  const memoryStorage: StorageProbeTarget = {
    getItem: (k) => (store.has(k) ? store.get(k)! : null),
    setItem: (k, v) => {
      store.set(k, v);
    },
    removeItem: (k) => {
      store.delete(k);
    },
  };

  assert.equal(getKeepSignedInPreference(memoryStorage), true);

  setKeepSignedInPreference(false, memoryStorage);
  assert.equal(getKeepSignedInPreference(memoryStorage), false);

  setKeepSignedInPreference(true, memoryStorage);
  assert.equal(getKeepSignedInPreference(memoryStorage), true);

  const throwingStorage: StorageProbeTarget = {
    getItem: () => {
      throw new Error('SecurityError');
    },
    setItem: () => {
      throw new Error('SecurityError');
    },
    removeItem: () => {},
  };

  setKeepSignedInPreference(false);
  assert.equal(getKeepSignedInPreference(throwingStorage), false);
  setKeepSignedInPreference(true);
  assert.equal(getKeepSignedInPreference(throwingStorage), true);
  resetServerCookieSessionCacheForTest();
});

test('ServerCookiePersistence ignores non-authUser keys and awaits POST /api/auth/session on _set', async () => {
  resetServerCookieSessionCacheForTest();
  const originalWindow = (globalThis as any).window;
  const originalFetch = globalThis.fetch;

  const calls: Array<{ method: string; url: string }> = [];
  const sampleSession: ServerSessionUserJson = {
    uid: 'user-set-1',
    email: 'teacher@example.dz',
    emailVerified: true,
    isAnonymous: false,
    apiKey: 'web-api-key',
    appName: '[DEFAULT]',
    stsTokenManager: {
      refreshToken: 'refresh-set-1',
      accessToken: 'id-token-set-1',
      expirationTime: Date.now() + 3600_000,
    },
  };

  (globalThis as any).window = { location: { hostname: 'localhost' } };
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(input), method: init?.method || 'GET' });
    return new Response(JSON.stringify({ ok: true, authenticated: false }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    const persistence = new ServerCookiePersistence();
    assert.equal(await persistence._get('firebase:persistence:key:[DEFAULT]'), null);
    assert.equal(calls.length, 0);

    await persistence._set('firebase:persistence:key:[DEFAULT]', 'LOCAL');
    assert.equal(calls.length, 0);

    await persistence._set('firebase:authUser:key:[DEFAULT]', sampleSession);
    assert.equal(calls.filter((c) => c.method === 'POST').length, 1);
  } finally {
    resetServerCookieSessionCacheForTest();
    (globalThis as any).window = originalWindow;
    globalThis.fetch = originalFetch;
  }
});

test('ensureAuthPersistenceConfigured waits for _initializationPromise without overwriting resolved LOCAL persistence', async () => {
  resetServerCookieSessionCacheForTest();
  let initResolved = false;
  let setPersistenceCalled = false;

  const mockAuth = {
    currentUser: null,
    setPersistence: async () => {
      setPersistenceCalled = true;
    },
    _getPersistenceType: () => 'LOCAL',
    _initializationPromise: Promise.resolve().then(() => {
      initResolved = true;
    }),
  } as unknown as Auth;

  await ensureAuthPersistenceConfigured(mockAuth);
  assert.equal(initResolved, true);
  assert.equal(setPersistenceCalled, false);
});

test('applyKeepSignedInPersistence switches to session/memory persistence and clears server cookie when unchecked', async () => {
  resetServerCookieSessionCacheForTest();
  const originalWindow = (globalThis as any).window;
  const originalFetch = globalThis.fetch;

  const calls: string[] = [];
  const applied: Persistence[] = [];

  (globalThis as any).window = { location: { hostname: 'localhost' } };
  globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
    calls.push(init?.method || 'GET');
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }) as typeof fetch;

  const mockAuth = { currentUser: null } as unknown as Auth;

  try {
    await applyKeepSignedInPersistence(mockAuth, false, {
      setPersistenceFn: async (_auth, persistence) => {
        applied.push(persistence);
      },
    });

    assert.equal(getKeepSignedInPreference(), false);
    assert.ok(calls.includes('DELETE'));
    assert.ok(
      applied[0] === browserSessionPersistence || applied[0] === inMemoryPersistence
    );
  } finally {
    resetServerCookieSessionCacheForTest();
    (globalThis as any).window = originalWindow;
    globalThis.fetch = originalFetch;
  }
});

test('requestIframeStorageAccessSafely resolves false promptly when requestStorageAccess stalls', async () => {
  const originalDocument = (globalThis as any).document;
  (globalThis as any).document = {
    hasStorageAccess: () => Promise.resolve(false),
    requestStorageAccess: () => new Promise<void>(() => {}),
  };

  try {
    const start = Date.now();
    const granted = await requestIframeStorageAccessSafely(30);
    assert.equal(granted, false);
    assert.ok(Date.now() - start < 250);
  } finally {
    (globalThis as any).document = originalDocument;
  }
});

test('applyKeepSignedInPersistence skips redundant setPersistence when auth already uses matching LOCAL persistence', async () => {
  resetServerCookieSessionCacheForTest();
  let setPersistenceCalls = 0;

  const mockAuth = {
    currentUser: null,
    _getPersistenceType: () => 'LOCAL',
    setPersistence: async () => {
      setPersistenceCalls += 1;
    },
  } as unknown as Auth;

  try {
    await applyKeepSignedInPersistence(mockAuth, true);
    assert.equal(getKeepSignedInPreference(), true);
    assert.equal(setPersistenceCalls, 0);
  } finally {
    resetServerCookieSessionCacheForTest();
  }
});

