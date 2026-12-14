import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVE_AUTH_UID_STORAGE_KEY,
  StorageLike,
  USER_SCOPED_STORAGE_KEYS,
  beginAuthTransaction,
  clearUserScopedStorage,
  isAuthBootstrapReady,
  isAuthTransactionActive,
  resetAuthTransactionsForTest,
  syncActiveAuthStorageUid,
  waitForAuthTransaction,
} from './authSessionBootstrap';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike & { dump: () => Record<string, string> } {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
    removeItem(key: string) {
      map.delete(key);
    },
    dump() {
      return Object.fromEntries(map.entries());
    },
  };
}

test('clearUserScopedStorage removes user keys and offline caches while preserving device UI prefs', () => {
  const storage = createMemoryStorage({
    theme: 'dark',
    i18nextLng: 'ar',
    current_app_role: 'director',
    algeria_lab_school_id: 'school_abc',
    offline_cache_uid1_equipment: '[]',
    offline_cache_uid2_chemicals: '[]',
  });

  clearUserScopedStorage(storage);
  assert.deepEqual(storage.dump(), {
    theme: 'dark',
    i18nextLng: 'ar',
  });
});

test('syncActiveAuthStorageUid clears stale data on sign-out and on account switch, and is idempotent on same UID', () => {
  const storage = createMemoryStorage({
    theme: 'light',
    current_app_role: 'director',
    algeria_lab_school_id: 'school_old',
    [ACTIVE_AUTH_UID_STORAGE_KEY]: 'uid-1',
  });

  // Same user stays intact
  assert.equal(syncActiveAuthStorageUid('uid-1', storage), false);
  assert.equal(storage.getItem('current_app_role'), 'director');
  assert.equal(storage.getItem('algeria_lab_school_id'), 'school_old');

  // Switching to another account purges previous account keys
  assert.equal(syncActiveAuthStorageUid('uid-2', storage), true);
  assert.equal(storage.getItem(ACTIVE_AUTH_UID_STORAGE_KEY), 'uid-2');
  for (const key of USER_SCOPED_STORAGE_KEYS) {
    assert.equal(storage.getItem(key), null);
  }
  assert.equal(storage.getItem('theme'), 'light');

  // Simulate uid-2 hydrating localStorage, then signing out
  storage.setItem('current_app_role', 'teacher');
  assert.equal(syncActiveAuthStorageUid(null, storage), true);
  assert.equal(storage.getItem('current_app_role'), null);
  assert.equal(storage.getItem(ACTIVE_AUTH_UID_STORAGE_KEY), null);
  assert.equal(storage.getItem('theme'), 'light');
});

test('isAuthBootstrapReady gates routes until transaction, role, and school match current UID', () => {
  assert.equal(
    isAuthBootstrapReady({
      userUid: null,
      authTransactionActive: false,
      roleLoading: false,
      syncedUid: null,
      schoolLoading: false,
      schoolLoadedUid: null,
    }),
    false
  );

  // During active login/signup write transaction -> not ready
  assert.equal(
    isAuthBootstrapReady({
      userUid: 'uid-1',
      authTransactionActive: true,
      roleLoading: false,
      syncedUid: 'uid-1',
      schoolLoading: false,
      schoolLoadedUid: 'uid-1',
    }),
    false
  );

  // Stale previous UID in SchoolContext -> not ready
  assert.equal(
    isAuthBootstrapReady({
      userUid: 'uid-2',
      authTransactionActive: false,
      roleLoading: false,
      syncedUid: 'uid-2',
      schoolLoading: false,
      schoolLoadedUid: 'uid-1',
    }),
    false
  );

  // Everything settled for active UID -> ready
  assert.equal(
    isAuthBootstrapReady({
      userUid: 'uid-2',
      authTransactionActive: false,
      roleLoading: false,
      syncedUid: 'uid-2',
      schoolLoading: false,
      schoolLoadedUid: 'uid-2',
    }),
    true
  );
});

test('auth transaction lock supports nested releases and resolves waiters', async () => {
  resetAuthTransactionsForTest();
  assert.equal(isAuthTransactionActive(), false);

  const releaseOuter = beginAuthTransaction();
  const releaseInner = beginAuthTransaction();
  assert.equal(isAuthTransactionActive(), true);

  let resolved = false;
  const waitPromise = waitForAuthTransaction(2000).then(() => {
    resolved = true;
  });

  releaseInner();
  await Promise.resolve();
  assert.equal(isAuthTransactionActive(), true);
  assert.equal(resolved, false);

  // Idempotent double release should not break outer lock
  releaseInner();
  assert.equal(isAuthTransactionActive(), true);

  releaseOuter();
  await waitPromise;
  assert.equal(isAuthTransactionActive(), false);
  assert.equal(resolved, true);
});

test('syncActiveAuthStorageUid and clearUserScopedStorage do not throw when window.localStorage getter throws SecurityError', () => {
  const originalWindow = (globalThis as any).window;
  const fakeWindow = {};
  Object.defineProperty(fakeWindow, 'localStorage', {
    configurable: true,
    get() {
      throw new Error('SecurityError: Blocked access to localStorage');
    },
  });
  (globalThis as any).window = fakeWindow;

  try {
    assert.equal(syncActiveAuthStorageUid('uid-restricted-1'), false);
    assert.equal(syncActiveAuthStorageUid(null), false);
    assert.doesNotThrow(() => clearUserScopedStorage());
  } finally {
    (globalThis as any).window = originalWindow;
  }
});
