import { Chemical } from '../../types/chemicals';
import { queryClient } from '../queryClient';
import { db, auth, getUserCollection } from '../../firebase';
import { writeBatch, doc, getDocs, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

function stripUndefined<T extends Record<string, any>>(obj: T): Record<string, any> {
  const cleaned: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      cleaned[k] = v;
    }
  }
  return cleaned;
}

function getActiveSchoolId(): string | null {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('algeria_lab_school_id');
    if (stored && stored !== 'school_001' && stored.trim() !== '') {
      return stored.trim();
    }
  }
  return auth.currentUser?.uid || null;
}

function getTargetSchoolIds(): string[] {
  const ids = new Set<string>();
  const active = getActiveSchoolId();
  if (active) ids.add(active);
  if (auth.currentUser?.uid) ids.add(auth.currentUser.uid);
  return Array.from(ids);
}

function getAllOfflineCacheKeys(): string[] {
  const keys = new Set<string>();
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  const sid = getActiveSchoolId();
  keys.add(`offline_cache_${uid}_chemicals`);
  if (sid && sid !== uid) keys.add(`offline_cache_${uid}_${sid}_chemicals`);
  return Array.from(keys);
}

function getOfflineCache(): Chemical[] {
  try {
    for (const k of getAllOfflineCacheKeys()) {
      const raw = localStorage.getItem(k);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    }
    return [];
  } catch {
    return [];
  }
}

const MAX_OFFLINE_CACHE_BYTES = 350 * 1024;

function setOfflineCache(items: Chemical[]) {
  try {
    const serialized = JSON.stringify(items);
    if (serialized.length > MAX_OFFLINE_CACHE_BYTES) return;
    for (const k of getAllOfflineCacheKeys()) {
      localStorage.setItem(k, serialized);
    }
  } catch (e) {
    console.warn('Could not save chemicals cache to localStorage', e);
  }
}

function getExistingCachedItems(): Chemical[] {
  const withUid = queryClient.getQueryData(['chemicals', auth.currentUser?.uid]) as Chemical[] | undefined;
  if (Array.isArray(withUid)) return withUid;
  const legacy = queryClient.getQueryData(['chemicals']) as Chemical[] | undefined;
  if (Array.isArray(legacy)) return legacy;
  const matched = queryClient.getQueriesData<Chemical[]>({ queryKey: ['chemicals'] });
  for (const [, val] of matched) {
    if (Array.isArray(val)) return val;
  }
  return getOfflineCache();
}

function syncQueryCache(items: Chemical[]) {
  setOfflineCache(items);
  queryClient.setQueryData(['chemicals', auth.currentUser?.uid], items);
  queryClient.setQueriesData({ queryKey: ['chemicals'] }, items);
}

export const getChemicals = async (): Promise<Chemical[]> => {
  if (!auth.currentUser) {
    return getOfflineCache();
  }

  try {
    for (const schoolId of getTargetSchoolIds()) {
      const colRef = getUserCollection(schoolId, 'chemicals');
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Chemical[];
        syncQueryCache(items);
        return items;
      }
    }
    syncQueryCache([]);
    return [];
  } catch (fsErr) {
    console.warn('Firestore error in getChemicals:', fsErr);
  }

  return getOfflineCache();
};

export const createChemical = async (data: Partial<Chemical>): Promise<Chemical> => {
  const created = {
    ...data,
    id:
      data.id ||
      (typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2, 11)),
  } as Chemical;

  const schoolId = getActiveSchoolId();
  if (schoolId && auth.currentUser) {
    const docRef = doc(getUserCollection(schoolId, 'chemicals'), created.id);
    const writePromise = setDoc(
      docRef,
      { ...stripUndefined(created), createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
      { merge: true }
    );
    if (typeof navigator === 'undefined' || navigator.onLine) {
      await writePromise;
    } else {
      void writePromise.catch((e) => console.warn('Offline queue error in createChemical:', e));
    }
  }

  const existing = getExistingCachedItems();
  const updated = [created, ...existing.filter((e) => e.id !== created.id)];
  syncQueryCache(updated);
  return created;
};

export const updateChemical = async (id: string, data: Partial<Chemical>): Promise<Chemical> => {
  const cleanedData = stripUndefined(data);
  const updatedItem: Chemical = { id, ...cleanedData } as Chemical;

  const targets = getTargetSchoolIds();
  if (targets.length > 0 && auth.currentUser) {
    const writePromises = targets.map((schoolId) => {
      const docRef = doc(getUserCollection(schoolId, 'chemicals'), id);
      return setDoc(docRef, { ...cleanedData, updatedAt: serverTimestamp() }, { merge: true });
    });
    if (typeof navigator === 'undefined' || navigator.onLine) {
      await Promise.all(writePromises);
    } else {
      void Promise.allSettled(writePromises);
    }
  }

  const existing = getExistingCachedItems();
  const updated = existing.map((e) => (e.id === id ? { ...e, ...updatedItem } : e));
  syncQueryCache(updated);
  return updated.find((e) => e.id === id) || updatedItem;
};

export const updateChemicalsBulk = async (
  updates: { id: string; data: Partial<Chemical> }[]
): Promise<void> => {
  if (!updates || updates.length === 0) return;

  const cleanedUpdates = updates.map((u) => ({
    id: u.id,
    data: stripUndefined(u.data),
  }));

  const targetSchoolIds = getTargetSchoolIds();
  if (targetSchoolIds.length > 0 && auth.currentUser) {
    for (const schoolId of targetSchoolIds) {
      for (let i = 0; i < cleanedUpdates.length; i += 400) {
        const chunk = cleanedUpdates.slice(i, i + 400);
        const batch = writeBatch(db);
        chunk.forEach((u) => {
          const docRef = doc(getUserCollection(schoolId, 'chemicals'), u.id);
          batch.set(docRef, { ...u.data, updatedAt: serverTimestamp() }, { merge: true });
        });
        if (typeof navigator === 'undefined' || navigator.onLine) {
          await batch.commit();
        } else {
          void batch.commit().catch((e) => console.warn('Offline queue error in updateChemicalsBulk:', e));
        }
      }
    }
  }

  const updateMap = new Map(cleanedUpdates.map((u) => [u.id, u.data]));
  const existing = getExistingCachedItems();
  const next = existing.map((item) => {
    const patch = updateMap.get(item.id);
    return patch ? { ...item, ...patch } : item;
  });
  syncQueryCache(next);
};

export const deleteChemical = async (id: string): Promise<void> => {
  const targetSchoolIds = getTargetSchoolIds();
  if (targetSchoolIds.length > 0 && auth.currentUser) {
    const deletePromises = targetSchoolIds.map((schoolId) => {
      const docRef = doc(getUserCollection(schoolId, 'chemicals'), id);
      return deleteDoc(docRef);
    });
    if (typeof navigator === 'undefined' || navigator.onLine) {
      await Promise.all(deletePromises);
    } else {
      void Promise.allSettled(deletePromises);
    }
  }

  const existing = getExistingCachedItems();
  syncQueryCache(existing.filter((e) => e.id !== id));
};

export const deleteChemicalsBulk = async (ids: string[]): Promise<void> => {
  const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
  if (uniqueIds.length === 0) return;

  const targetSchoolIds = getTargetSchoolIds();
  if (targetSchoolIds.length > 0 && auth.currentUser) {
    const commitPromises: Promise<void>[] = [];
    for (const schoolId of targetSchoolIds) {
      for (let i = 0; i < uniqueIds.length; i += 400) {
        const chunk = uniqueIds.slice(i, i + 400);
        const batch = writeBatch(db);
        chunk.forEach((id) => {
          const docRef = doc(getUserCollection(schoolId, 'chemicals'), id);
          batch.delete(docRef);
        });
        commitPromises.push(batch.commit());
      }
    }
    if (typeof navigator === 'undefined' || navigator.onLine) {
      await Promise.all(commitPromises);
    } else {
      void Promise.allSettled(commitPromises);
    }
  }

  const idSet = new Set(uniqueIds);
  const existing = getExistingCachedItems();
  syncQueryCache(existing.filter((item) => !idSet.has(item.id)));
};

export const createChemicalsBulk = async (items: Partial<Chemical>[]): Promise<Chemical[]> => {
  const formatted = items.map((item) => ({
    ...item,
    id:
      item.id ||
      (typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2, 11)),
  })) as Chemical[];

  const schoolId = getActiveSchoolId();
  if (schoolId && auth.currentUser) {
    for (let i = 0; i < formatted.length; i += 400) {
      const chunk = formatted.slice(i, i + 400);
      const batch = writeBatch(db);
      chunk.forEach((item) => {
        const docRef = doc(getUserCollection(schoolId, 'chemicals'), item.id);
        batch.set(
          docRef,
          {
            ...stripUndefined(item),
            updatedAt: serverTimestamp(),
            createdAt: serverTimestamp(),
          },
          { merge: true }
        );
      });
      if (typeof navigator === 'undefined' || navigator.onLine) {
        await batch.commit();
      } else {
        void batch.commit().catch((e) => console.warn('Offline queue error in createChemicalsBulk:', e));
      }
    }
  }

  const existing = getExistingCachedItems();
  const existingMap = new Map(existing.map((e) => [e.id, e]));
  formatted.forEach((f) => existingMap.set(f.id, f));
  const merged = Array.from(existingMap.values());
  syncQueryCache(merged);

  return formatted;
};
