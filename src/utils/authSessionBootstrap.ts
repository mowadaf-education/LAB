export const ACTIVE_AUTH_UID_STORAGE_KEY = 'mekhbari_active_auth_uid';

export const USER_SCOPED_STORAGE_KEYS = [
  'current_app_role',
  'current_teacher_profile',
  'current_user_profile',
  'algeria_lab_school_id',
  'algeria_lab_school_name',
  'algeria_lab_directorate',
  'algeria_lab_commune',
  'algeria_lab_job_title',
  'algeria_lab_grade_code',
  'algeria_lab_grade_name',
  'algeria_lab_corps',
  'algeria_lab_category',
  'algeria_lab_statutory_grade',
  'algeria_lab_education_level',
  'algeria_lab_school_logo',
  'offline_daily_reports',
  'offline_equipment',
  'offline_chemicals',
  'offline_safety_incidents',
  'offline_activity_requests',
  'mekhbari_last_visited_hub',
] as const;

export interface StorageLike {
  length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function resolveStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage || null;
  } catch {
    return null;
  }
}

export function clearUserScopedStorage(storage?: StorageLike | null): void {
  const target = resolveStorage(storage);
  if (!target) return;

  try {
    for (const key of USER_SCOPED_STORAGE_KEYS) {
      target.removeItem(key);
    }

    const dynamicKeys: string[] = [];
    for (let i = 0; i < target.length; i++) {
      const k = target.key(i);
      if (k && k.startsWith('offline_cache_')) {
        dynamicKeys.push(k);
      }
    }
    for (const k of dynamicKeys) {
      target.removeItem(k);
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

/**
 * Ensures localStorage does not leak stale role/school/profile state across sign-outs or account switches.
 * Returns true if storage had to be reset because the active UID changed or cleared.
 */
export function syncActiveAuthStorageUid(uid: string | null, storage?: StorageLike | null): boolean {
  const target = resolveStorage(storage);
  if (!target) return false;

  try {
    const previousUid = target.getItem(ACTIVE_AUTH_UID_STORAGE_KEY);
    if (!uid) {
      const hasAnyScopedKey =
        Boolean(previousUid) ||
        USER_SCOPED_STORAGE_KEYS.some((key) => target.getItem(key) !== null);
      if (hasAnyScopedKey) {
        clearUserScopedStorage(target);
      }
      target.removeItem(ACTIVE_AUTH_UID_STORAGE_KEY);
      return hasAnyScopedKey;
    }

    if (previousUid !== uid) {
      clearUserScopedStorage(target);
      target.setItem(ACTIVE_AUTH_UID_STORAGE_KEY, uid);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function isInIframeSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    // Cross-origin frame access throws SecurityError, which confirms we are inside an iframe
    return true;
  }
}

export interface AuthBootstrapReadinessInput {
  userUid: string | null;
  authTransactionActive: boolean;
  roleLoading: boolean;
  syncedUid: string | null;
  schoolLoading: boolean;
  schoolLoadedUid: string | null;
}

export function isAuthBootstrapReady(input: AuthBootstrapReadinessInput): boolean {
  if (!input.userUid) return false;
  if (input.authTransactionActive) return false;
  if (input.roleLoading) return false;
  if (input.syncedUid !== input.userUid) return false;
  if (input.schoolLoading) return false;
  if (input.schoolLoadedUid !== input.userUid) return false;
  return true;
}

// ---------------------------------------------------------------------------
// Auth Transaction Lock
// Keeps Login / Signup mounted and defers automatic Firestore context reads
// until multi-step post-auth profile & school writes finish cleanly.
// ---------------------------------------------------------------------------

let activeTransactionCount = 0;
const txListeners = new Set<(active: boolean) => void>();
const txWaiters = new Set<() => void>();

function notifyTransactionListeners(): void {
  const active = activeTransactionCount > 0;
  txListeners.forEach((listener) => {
    try {
      listener(active);
    } catch {
      // Ignore listener failure
    }
  });
  if (!active) {
    const waiters = Array.from(txWaiters);
    txWaiters.clear();
    waiters.forEach((resolve) => resolve());
  }
}

export function beginAuthTransaction(): () => void {
  activeTransactionCount += 1;
  notifyTransactionListeners();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeTransactionCount = Math.max(0, activeTransactionCount - 1);
    notifyTransactionListeners();
  };
}

export function isAuthTransactionActive(): boolean {
  return activeTransactionCount > 0;
}

export function subscribeAuthTransaction(listener: (active: boolean) => void): () => void {
  txListeners.add(listener);
  return () => {
    txListeners.delete(listener);
  };
}

export function waitForAuthTransaction(timeoutMs: number = 10000): Promise<void> {
  if (activeTransactionCount === 0) {
    return Promise.resolve();
  }
  return new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      txWaiters.delete(finish);
      if (timer) clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, timeoutMs);
    txWaiters.add(finish);
  });
}

export function resetAuthTransactionsForTest(): void {
  activeTransactionCount = 0;
  notifyTransactionListeners();
}
