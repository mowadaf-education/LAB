import test from 'node:test';
import assert from 'node:assert/strict';
import type { FirebaseApp } from 'firebase/app';
import type { Persistence, PopupRedirectResolver } from 'firebase/auth';
import {
  buildAuthPersistenceHierarchy,
  initializePersistentAuth,
  probeStorageWritable,
  waitForAuthStateReady,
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

test('buildAuthPersistenceHierarchy orders IndexedDB -> local -> session -> memory and deduplicates', () => {
  const idb = createStubPersistence('LOCAL_IDB');
  const local = createStubPersistence('LOCAL');
  const session = createStubPersistence('SESSION');
  const memory = createStubPersistence('NONE');

  const hierarchy = buildAuthPersistenceHierarchy({
    indexedDB: idb,
    local,
    session,
    memory,
  });

  assert.deepEqual(hierarchy, [idb, local, session, memory]);

  const deduped = buildAuthPersistenceHierarchy({
    indexedDB: idb,
    local: idb,
    session: null,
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
