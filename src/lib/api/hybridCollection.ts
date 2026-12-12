import { queryClient } from '../queryClient';
import { db, auth, getUserCollection } from '../../firebase';
import { writeBatch, doc, getDocs, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

export function stripUndefined<T extends Record<string, any>>(obj: T): Record<string, any> {
  const cleaned: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      cleaned[k] = v;
    }
  }
  return cleaned;
}

export function getActiveSchoolId(): string | null {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('algeria_lab_school_id');
    if (stored && stored !== 'school_001' && stored.trim() !== '') {
      return stored.trim();
    }
  }
  return auth.currentUser?.uid || null;
}

export function getTargetSchoolIds(): string[] {
  const ids = new Set<string>();
  const active = getActiveSchoolId();
  if (active) ids.add(active);
  if (auth.currentUser?.uid) ids.add(auth.currentUser.uid);
  return Array.from(ids);
}

export function createHybridId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 11);
}

export interface HybridCollectionConfig<T extends { id: string }> {
  collectionKey: string;
  endpoint?: string;
  buildDefaultPayload?: (data: Partial<T>) => Partial<T>;
}

export function readScopedOfflineCache<T>(collectionKey: string, uid?: string | null): T[] {
  if (typeof window === 'undefined') return [];
  const activeUid = uid ?? auth.currentUser?.uid;
  if (!activeUid) return [];
  try {
    const raw = localStorage.getItem(`offline_cache_${activeUid}_${collectionKey}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as T[];
    }
  } catch {
    // Ignore invalid offline cache JSON
  }
  return [];
}

const MAX_OFFLINE_CACHE_BYTES = 350 * 1024;

export function createHybridCollectionClient<T extends { id: string }>({
  collectionKey,
  buildDefaultPayload,
}: HybridCollectionConfig<T>) {
  function getAllCacheKeys(): string[] {
    const keys = new Set<string>();
    const uid = auth.currentUser?.uid;
    if (!uid) return [];
    const sid = getActiveSchoolId();
    keys.add(`offline_cache_${uid}_${collectionKey}`);
    if (sid && sid !== uid) keys.add(`offline_cache_${uid}_${sid}_${collectionKey}`);
    return Array.from(keys);
  }

  function getOfflineCache(): T[] {
    if (typeof window === 'undefined') return [];
    try {
      for (const k of getAllCacheKeys()) {
        const raw = localStorage.getItem(k);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed as T[];
        }
      }
      return [];
    } catch {
      return [];
    }
  }

  function setOfflineCache(items: T[]) {
    if (typeof window === 'undefined') return;
    try {
      const serialized = JSON.stringify(items);
      if (serialized.length > MAX_OFFLINE_CACHE_BYTES) return;
      for (const k of getAllCacheKeys()) {
        localStorage.setItem(k, serialized);
      }
    } catch (e) {
      console.warn(`Could not save ${collectionKey} cache to localStorage`, e);
    }
  }

  function getExistingCachedItems(): T[] {
    const withUid = queryClient.getQueryData([collectionKey, auth.currentUser?.uid]) as T[] | undefined;
    if (Array.isArray(withUid)) return withUid;
    const legacy = queryClient.getQueryData([collectionKey]) as T[] | undefined;
    if (Array.isArray(legacy)) return legacy;
    const matched = queryClient.getQueriesData<T[]>({ queryKey: [collectionKey] });
    for (const [, val] of matched) {
      if (Array.isArray(val)) return val;
    }
    return getOfflineCache();
  }

  function syncQueryCache(items: T[]) {
    setOfflineCache(items);
    queryClient.setQueryData([collectionKey, auth.currentUser?.uid], items);
    queryClient.setQueriesData({ queryKey: [collectionKey] }, items);
  }

  async function list(): Promise<T[]> {
    if (!auth.currentUser) {
      return getOfflineCache();
    }

    try {
      let anyResponded = false;
      for (const schoolId of getTargetSchoolIds()) {
        const colRef = getUserCollection(schoolId, collectionKey);
        const snap = await getDocs(colRef);
        anyResponded = true;
        if (!snap.empty) {
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as T[];
          syncQueryCache(items);
          return items;
        }
      }
      if (anyResponded) {
        syncQueryCache([]);
        return [];
      }
    } catch (fsErr) {
      console.warn(`Firestore error in ${collectionKey}.list:`, fsErr);
    }

    return getOfflineCache();
  }

  async function create(data: Partial<T>): Promise<T> {
    const defaults = buildDefaultPayload ? buildDefaultPayload(data) : {};
    const created = {
      ...defaults,
      ...data,
      id: data.id || createHybridId(),
    } as T;

    const schoolId = getActiveSchoolId();
    if (schoolId && auth.currentUser) {
      const docRef = doc(getUserCollection(schoolId, collectionKey), created.id);
      const writePromise = setDoc(
        docRef,
        { ...stripUndefined(created), createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
        { merge: true }
      );
      if (typeof navigator === 'undefined' || navigator.onLine) {
        await writePromise;
      } else {
        void writePromise.catch((fsErr) => {
          console.warn(`Offline Firestore queue error in ${collectionKey}.create:`, fsErr);
        });
      }
    }

    const existing = getExistingCachedItems();
    syncQueryCache([created, ...existing.filter((item) => item.id !== created.id)]);
    return created;
  }

  async function update(id: string, data: Partial<T>): Promise<T> {
    const cleaned = stripUndefined(data);
    const updatedItem = { id, ...cleaned } as T;

    const targets = getTargetSchoolIds();
    if (targets.length > 0 && auth.currentUser) {
      const writePromises = targets.map((schoolId) => {
        const docRef = doc(getUserCollection(schoolId, collectionKey), id);
        return setDoc(docRef, { ...cleaned, updatedAt: serverTimestamp() }, { merge: true });
      });
      if (typeof navigator === 'undefined' || navigator.onLine) {
        await Promise.all(writePromises);
      } else {
        void Promise.allSettled(writePromises);
      }
    }

    const existing = getExistingCachedItems();
    const next = existing.map((item) => (item.id === id ? { ...item, ...updatedItem } : item));
    syncQueryCache(next);
    return next.find((item) => item.id === id) || updatedItem;
  }

  async function remove(id: string): Promise<void> {
    const targets = getTargetSchoolIds();
    if (targets.length > 0 && auth.currentUser) {
      const promises = targets.map((schoolId) =>
        deleteDoc(doc(getUserCollection(schoolId, collectionKey), id))
      );
      if (typeof navigator === 'undefined' || navigator.onLine) {
        await Promise.all(promises);
      } else {
        void Promise.allSettled(promises);
      }
    }

    const existing = getExistingCachedItems();
    syncQueryCache(existing.filter((item) => item.id !== id));
  }

  async function createBulk(items: Partial<T>[]): Promise<T[]> {
    const formatted = items.map((item) => ({
      ...(buildDefaultPayload ? buildDefaultPayload(item) : {}),
      ...item,
      id: item.id || createHybridId(),
    })) as T[];

    const schoolId = getActiveSchoolId();
    if (schoolId && auth.currentUser) {
      for (let i = 0; i < formatted.length; i += 400) {
        const batch = writeBatch(db);
        formatted.slice(i, i + 400).forEach((item) => {
          const docRef = doc(getUserCollection(schoolId, collectionKey), item.id);
          batch.set(
            docRef,
            { ...stripUndefined(item), createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
            { merge: true }
          );
        });
        if (typeof navigator === 'undefined' || navigator.onLine) {
          await batch.commit();
        } else {
          void batch.commit().catch((e) => console.warn(`Offline bulk queue error in ${collectionKey}:`, e));
        }
      }
    }

    const existing = getExistingCachedItems();
    const map = new Map<string, T>();
    existing.forEach((e) => map.set(e.id, e));
    formatted.forEach((f) => map.set(f.id, f));
    syncQueryCache(Array.from(map.values()));
    return formatted;
  }

  async function removeBulk(ids: string[]): Promise<void> {
    const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
    if (uniqueIds.length === 0) return;

    const targets = getTargetSchoolIds();
    if (targets.length > 0 && auth.currentUser) {
      const promises: Promise<void>[] = [];
      for (const schoolId of targets) {
        for (let i = 0; i < uniqueIds.length; i += 400) {
          const batch = writeBatch(db);
          uniqueIds.slice(i, i + 400).forEach((id) => {
            batch.delete(doc(getUserCollection(schoolId, collectionKey), id));
          });
          promises.push(batch.commit());
        }
      }
      if (typeof navigator === 'undefined' || navigator.onLine) {
        await Promise.all(promises);
      } else {
        void Promise.allSettled(promises);
      }
    }

    const idSet = new Set(uniqueIds);
    const existing = getExistingCachedItems();
    syncQueryCache(existing.filter((item) => !idSet.has(item.id)));
  }

  return {
    list,
    create,
    update,
    remove,
    createBulk,
    removeBulk,
  };
}
