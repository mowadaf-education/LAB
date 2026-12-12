import { queryClient } from '../queryClient';
import { db, auth, getUserCollection } from '../../firebase';
import { writeBatch, doc, getDocs, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import type { GlasswareImageKey } from '../../data/glasswareCatalogData';

export type GlasswareStatus = 'جيدة' | 'مكسورة' | 'تحتاج إصلاح' | 'مفقودة';

export interface GlasswareItem {
  id: string;
  designationFr: string;
  nameAr: string;
  type: string;
  unit: string;
  quantity: number;
  status: GlasswareStatus;
  location: string;
  notes: string;
  imageKey?: GlasswareImageKey;
  imageUrl?: string;
  createdAt?: any;
  updatedAt?: any;
}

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
  keys.add(`offline_cache_${uid}_glassware_inventory`);
  if (sid && sid !== uid) keys.add(`offline_cache_${uid}_${sid}_glassware_inventory`);
  return Array.from(keys);
}

function getOfflineCache(): GlasswareItem[] {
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

function setOfflineCache(items: GlasswareItem[]) {
  try {
    const serialized = JSON.stringify(items);
    if (serialized.length > MAX_OFFLINE_CACHE_BYTES) return;
    for (const k of getAllOfflineCacheKeys()) {
      localStorage.setItem(k, serialized);
    }
  } catch (e) {
    console.warn('Could not save glassware cache to localStorage', e);
  }
}

function getExistingCachedItems(): GlasswareItem[] {
  const withUid = queryClient.getQueryData(['glassware_inventory', auth.currentUser?.uid]) as GlasswareItem[] | undefined;
  if (Array.isArray(withUid)) return withUid;
  const legacy = queryClient.getQueryData(['glassware_inventory']) as GlasswareItem[] | undefined;
  if (Array.isArray(legacy)) return legacy;
  const matched = queryClient.getQueriesData<GlasswareItem[]>({ queryKey: ['glassware_inventory'] });
  for (const [, val] of matched) {
    if (Array.isArray(val)) return val;
  }
  return getOfflineCache();
}

function syncQueryCache(items: GlasswareItem[]) {
  setOfflineCache(items);
  queryClient.setQueryData(['glassware_inventory', auth.currentUser?.uid], items);
  queryClient.setQueriesData({ queryKey: ['glassware_inventory'] }, items);
}

export const getGlassware = async (): Promise<GlasswareItem[]> => {
  if (!auth.currentUser) {
    return getOfflineCache();
  }

  try {
    for (const schoolId of getTargetSchoolIds()) {
      const colRef = getUserCollection(schoolId, 'glassware_inventory');
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as GlasswareItem[];
        syncQueryCache(items);
        return items;
      }
    }
    syncQueryCache([]);
    return [];
  } catch (fsErr) {
    console.warn('Firestore error in getGlassware:', fsErr);
  }

  return getOfflineCache();
};

export const createGlassware = async (data: Partial<GlasswareItem>): Promise<GlasswareItem> => {
  const created: GlasswareItem = {
    designationFr: data.designationFr || '',
    nameAr: data.nameAr || 'صنف زجاجي',
    type: data.type || 'أخرى',
    unit: data.unit || 'قطعة',
    quantity: Number(data.quantity) || 0,
    status: (data.status as GlasswareStatus) || 'جيدة',
    location: data.location || 'خزانة الزجاجيات',
    notes: data.notes || '',
    ...data,
    id:
      data.id ||
      (typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2, 11)),
  };

  const schoolId = getActiveSchoolId();
  if (schoolId && auth.currentUser) {
    const docRef = doc(getUserCollection(schoolId, 'glassware_inventory'), created.id);
    const writePromise = setDoc(
      docRef,
      { ...stripUndefined(created), createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
      { merge: true }
    );
    if (typeof navigator === 'undefined' || navigator.onLine) {
      await writePromise;
    } else {
      void writePromise.catch((e) => console.warn('Offline queue error in createGlassware:', e));
    }
  }

  const existing = getExistingCachedItems();
  const updated = [created, ...existing.filter((item) => item.id !== created.id)];
  syncQueryCache(updated);
  return created;
};

export const createGlasswareBulk = async (items: Partial<GlasswareItem>[]): Promise<GlasswareItem[]> => {
  const formatted: GlasswareItem[] = items.map((item) => ({
    designationFr: item.designationFr || '',
    nameAr: item.nameAr || 'صنف زجاجي',
    type: item.type || 'أخرى',
    unit: item.unit || 'قطعة',
    quantity: Number(item.quantity) || 0,
    status: (item.status as GlasswareStatus) || 'جيدة',
    location: item.location || 'خزانة الزجاجيات',
    notes: item.notes || '',
    ...item,
    id:
      item.id ||
      (typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2, 11)),
  }));

  const schoolId = getActiveSchoolId();
  if (schoolId && auth.currentUser) {
    for (let i = 0; i < formatted.length; i += 400) {
      const chunk = formatted.slice(i, i + 400);
      const batch = writeBatch(db);
      chunk.forEach((item) => {
        const docRef = doc(getUserCollection(schoolId, 'glassware_inventory'), item.id);
        batch.set(
          docRef,
          { ...stripUndefined(item), createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
          { merge: true }
        );
      });
      if (typeof navigator === 'undefined' || navigator.onLine) {
        await batch.commit();
      } else {
        void batch.commit().catch((e) => console.warn('Offline queue error in createGlasswareBulk:', e));
      }
    }
  }

  const existing = getExistingCachedItems();
  const map = new Map<string, GlasswareItem>();
  existing.forEach((e) => map.set(e.id, e));
  formatted.forEach((f) => map.set(f.id, f));
  const merged = Array.from(map.values());
  syncQueryCache(merged);
  return formatted;
};

export const updateGlassware = async (id: string, data: Partial<GlasswareItem>): Promise<GlasswareItem> => {
  const cleaned = stripUndefined(data);
  const targets = getTargetSchoolIds();
  if (targets.length > 0 && auth.currentUser) {
    const writePromises = targets.map((schoolId) => {
      const docRef = doc(getUserCollection(schoolId, 'glassware_inventory'), id);
      return setDoc(docRef, { ...cleaned, updatedAt: serverTimestamp() }, { merge: true });
    });
    if (typeof navigator === 'undefined' || navigator.onLine) {
      await Promise.all(writePromises);
    } else {
      void Promise.allSettled(writePromises);
    }
  }

  const existing = getExistingCachedItems();
  const updatedList = existing.map((item) => (item.id === id ? { ...item, ...cleaned } : item));
  syncQueryCache(updatedList);
  const found = updatedList.find((item) => item.id === id);
  return found || ({ id, ...cleaned } as GlasswareItem);
};

export const updateGlasswareBulk = async (
  updates: { id: string; data: Partial<GlasswareItem> }[]
): Promise<void> => {
  const normalized = updates
    .filter((u) => Boolean(u.id))
    .map((u) => ({ id: u.id, data: stripUndefined(u.data) }));
  if (normalized.length === 0) return;

  const targetSchoolIds = getTargetSchoolIds();
  if (targetSchoolIds.length > 0 && auth.currentUser) {
    const commitPromises: Promise<void>[] = [];
    for (const schoolId of targetSchoolIds) {
      for (let i = 0; i < normalized.length; i += 400) {
        const chunk = normalized.slice(i, i + 400);
        const batch = writeBatch(db);
        chunk.forEach(({ id, data }) => {
          const docRef = doc(getUserCollection(schoolId, 'glassware_inventory'), id);
          batch.set(docRef, { ...data, updatedAt: serverTimestamp() }, { merge: true });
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

  const patchMap = new Map(normalized.map((u) => [u.id, u.data]));
  const existing = getExistingCachedItems();
  const updatedList = existing.map((item) => {
    const patch = patchMap.get(item.id);
    return patch ? { ...item, ...patch } : item;
  });
  syncQueryCache(updatedList);
};

export const deleteGlassware = async (id: string): Promise<void> => {
  const targetSchoolIds = getTargetSchoolIds();
  if (targetSchoolIds.length > 0 && auth.currentUser) {
    const deletePromises = targetSchoolIds.map((schoolId) => {
      const docRef = doc(getUserCollection(schoolId, 'glassware_inventory'), id);
      return deleteDoc(docRef);
    });
    if (typeof navigator === 'undefined' || navigator.onLine) {
      await Promise.all(deletePromises);
    } else {
      void Promise.allSettled(deletePromises);
    }
  }

  const existing = getExistingCachedItems();
  syncQueryCache(existing.filter((item) => item.id !== id));
};

export const deleteGlasswareBulk = async (ids: string[]): Promise<void> => {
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
          const docRef = doc(getUserCollection(schoolId, 'glassware_inventory'), id);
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
