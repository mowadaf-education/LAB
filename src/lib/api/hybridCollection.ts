import { fetchWithAuth } from './client';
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
  endpoint: string;
  buildDefaultPayload?: (data: Partial<T>) => Partial<T>;
}

export function createHybridCollectionClient<T extends { id: string }>({
  collectionKey,
  endpoint,
  buildDefaultPayload,
}: HybridCollectionConfig<T>) {
  function getAllCacheKeys(): string[] {
    const keys = new Set<string>();
    const uid = auth.currentUser?.uid;
    const sid = getActiveSchoolId();
    if (uid) keys.add(`offline_cache_${uid}_${collectionKey}`);
    if (sid) keys.add(`offline_cache_${sid}_${collectionKey}`);
    keys.add(`offline_cache_${collectionKey}`);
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
    try {
      const result = await fetchWithAuth(endpoint);
      if (Array.isArray(result) && result.length > 0) {
        syncQueryCache(result);
        return result;
      }
    } catch (err) {
      console.warn(`API ${endpoint} unavailable, checking Firestore & cache:`, err);
    }

    try {
      for (const schoolId of getTargetSchoolIds()) {
        const colRef = getUserCollection(schoolId, collectionKey);
        const snap = await getDocs(colRef);
        if (!snap.empty) {
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as T[];
          syncQueryCache(items);
          return items;
        }
      }
    } catch (fsErr) {
      console.warn(`Firestore fallback error in ${collectionKey}.list:`, fsErr);
    }

    return getOfflineCache();
  }

  async function create(data: Partial<T>): Promise<T> {
    const defaults = buildDefaultPayload ? buildDefaultPayload(data) : {};
    const payload = {
      ...defaults,
      ...data,
      id: data.id || createHybridId(),
    } as T;

    let created = payload;
    let apiSucceeded = false;
    try {
      const result = await fetchWithAuth(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (result?.id) created = { ...payload, ...result };
      apiSucceeded = true;
    } catch (apiErr) {
      console.warn(`API POST ${endpoint} unavailable, falling back to Firestore & cache:`, apiErr);
    }

    try {
      const schoolId = getActiveSchoolId();
      if (schoolId) {
        const docRef = doc(getUserCollection(schoolId, collectionKey), created.id);
        const fsPromise = setDoc(
          docRef,
          { ...stripUndefined(created), createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
          { merge: true }
        ).catch((fsErr) => {
          console.warn(`Firestore mirror error in ${collectionKey}.create:`, fsErr);
        });
        if (!apiSucceeded) {
          await Promise.race([
            fsPromise,
            new Promise((resolve) => setTimeout(resolve, 1500)),
          ]);
        }
      }
    } catch (fsErr) {
      console.warn(`Firestore mirror error in ${collectionKey}.create:`, fsErr);
    }

    const existing = getExistingCachedItems();
    syncQueryCache([created, ...existing.filter((item) => item.id !== created.id)]);
    return created;
  }

  async function update(id: string, data: Partial<T>): Promise<T> {
    const cleaned = stripUndefined(data);
    let updatedItem = { id, ...cleaned } as T;
    let apiSucceeded = false;

    try {
      const result = await fetchWithAuth(`${endpoint}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(cleaned),
      });
      if (result?.id) updatedItem = { ...cleaned, ...result, id } as T;
      apiSucceeded = true;
    } catch (apiErr) {
      console.warn(`API PUT ${endpoint}/${id} unavailable, falling back to Firestore & cache:`, apiErr);
    }

    try {
      const targets = getTargetSchoolIds();
      if (targets.length > 0) {
        const fsPromise = Promise.allSettled(
          targets.map((schoolId) => {
            const docRef = doc(getUserCollection(schoolId, collectionKey), id);
            return setDoc(docRef, { ...cleaned, updatedAt: serverTimestamp() }, { merge: true });
          })
        ).catch((fsErr) => {
          console.warn(`Firestore mirror error in ${collectionKey}.update:`, fsErr);
        });
        if (!apiSucceeded) {
          await Promise.race([
            fsPromise,
            new Promise((resolve) => setTimeout(resolve, 1500)),
          ]);
        }
      }
    } catch (fsErr) {
      console.warn(`Firestore mirror error in ${collectionKey}.update:`, fsErr);
    }

    const existing = getExistingCachedItems();
    const next = existing.map((item) => (item.id === id ? { ...item, ...updatedItem } : item));
    syncQueryCache(next);
    return next.find((item) => item.id === id) || updatedItem;
  }

  async function remove(id: string): Promise<void> {
    let apiSucceeded = false;
    let fsSucceeded = false;

    try {
      await fetchWithAuth(`${endpoint}/${id}`, { method: 'DELETE' });
      apiSucceeded = true;
    } catch (apiErr) {
      console.warn(`API DELETE ${endpoint}/${id} unavailable, falling back to Firestore:`, apiErr);
    }

    try {
      const targets = getTargetSchoolIds();
      if (targets.length > 0) {
        const promises = targets.map((schoolId) =>
          deleteDoc(doc(getUserCollection(schoolId, collectionKey), id))
        );
        if (typeof navigator === 'undefined' || navigator.onLine) {
          await Promise.all(promises);
        } else {
          void Promise.allSettled(promises);
        }
        fsSucceeded = true;
      }
    } catch (fsErr) {
      console.warn(`Firestore delete error in ${collectionKey}.remove:`, fsErr);
    }

    const existing = getExistingCachedItems();
    syncQueryCache(existing.filter((item) => item.id !== id));

    if ((typeof navigator === 'undefined' || navigator.onLine) && !apiSucceeded && !fsSucceeded) {
      throw new Error(`Failed to delete item from ${collectionKey}`);
    }
  }

  async function createBulk(items: Partial<T>[]): Promise<T[]> {
    const formatted = items.map((item) => ({
      ...(buildDefaultPayload ? buildDefaultPayload(item) : {}),
      ...item,
      id: item.id || createHybridId(),
    })) as T[];

    try {
      const CHUNK = 200;
      for (let i = 0; i < formatted.length; i += CHUNK) {
        await fetchWithAuth(`${endpoint}/bulk`, {
          method: 'POST',
          body: JSON.stringify(formatted.slice(i, i + CHUNK)),
        });
      }
    } catch (apiErr) {
      console.warn(`API POST ${endpoint}/bulk unavailable, using Firestore fallback:`, apiErr);
    }

    try {
      const schoolId = getActiveSchoolId();
      if (schoolId) {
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
          await batch.commit();
        }
      }
    } catch (fsErr) {
      console.warn(`Firestore bulk write error in ${collectionKey}.createBulk:`, fsErr);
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

    let apiSucceeded = false;
    let fsSucceeded = false;

    try {
      const CHUNK = 200;
      for (let i = 0; i < uniqueIds.length; i += CHUNK) {
        await fetchWithAuth(`${endpoint}/bulk-delete`, {
          method: 'POST',
          body: JSON.stringify({ ids: uniqueIds.slice(i, i + CHUNK) }),
        });
      }
      apiSucceeded = true;
    } catch (bulkErr) {
      console.warn(`API POST ${endpoint}/bulk-delete unavailable, falling back:`, bulkErr);
      const CHUNK_API = 20;
      let allOk = true;
      for (let i = 0; i < uniqueIds.length; i += CHUNK_API) {
        const res = await Promise.allSettled(
          uniqueIds.slice(i, i + CHUNK_API).map((id) => fetchWithAuth(`${endpoint}/${id}`, { method: 'DELETE' }))
        );
        if (res.some((r) => r.status === 'rejected')) allOk = false;
      }
      apiSucceeded = allOk;
    }

    try {
      const targets = getTargetSchoolIds();
      if (targets.length > 0) {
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
        fsSucceeded = true;
      }
    } catch (fsErr) {
      console.warn(`Firestore bulk delete error in ${collectionKey}.removeBulk:`, fsErr);
    }

    const idSet = new Set(uniqueIds);
    const existing = getExistingCachedItems();
    syncQueryCache(existing.filter((item) => !idSet.has(item.id)));

    if ((typeof navigator === 'undefined' || navigator.onLine) && !apiSucceeded && !fsSucceeded) {
      throw new Error(`Failed to bulk delete items from ${collectionKey}`);
    }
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
