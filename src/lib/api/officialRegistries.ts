import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../../firebase';
import { queryClient } from '../queryClient';
import { createHybridId, getActiveSchoolId, getTargetSchoolIds } from './hybridCollection';
import {
  sanitizeOfficialRegistryDraft,
  sanitizeOfficialRegistryId,
  sanitizeOfficialRegistryUpdatePatch,
} from '../../utils/officialRegistriesUtils';
import type { OfficialRegisterCode, OfficialRegistryEntry } from '../../types/officialRegistries';

const COLLECTION_KEY = 'official_registries';
const QUERY_LIMIT = 500;
const MAX_OFFLINE_CACHE_BYTES = 350 * 1024;

function resolveEffectiveSchoolId(explicitSchoolId?: string | null): string | null {
  if (explicitSchoolId && explicitSchoolId !== 'school_001' && explicitSchoolId.trim() !== '') {
    return explicitSchoolId.trim();
  }
  return getActiveSchoolId();
}

function getCacheKey(schoolId?: string | null): string | null {
  const uid = auth.currentUser?.uid;
  if (!uid) return null;
  const sid = resolveEffectiveSchoolId(schoolId) || uid;
  return `offline_cache_${uid}_${sid}_${COLLECTION_KEY}`;
}

function readOfflineCache(schoolId?: string | null): OfficialRegistryEntry[] {
  if (typeof window === 'undefined') return [];
  const key = getCacheKey(schoolId);
  if (!key) return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OfficialRegistryEntry[]) : [];
  } catch {
    return [];
  }
}

function writeOfflineCache(items: OfficialRegistryEntry[], schoolId?: string | null): void {
  if (typeof window === 'undefined') return;
  const key = getCacheKey(schoolId);
  if (!key) return;
  try {
    const serialized = JSON.stringify(items);
    if (serialized.length <= MAX_OFFLINE_CACHE_BYTES) {
      localStorage.setItem(key, serialized);
    }
  } catch {
    // Ignore storage quota errors
  }
}

function syncCache(items: OfficialRegistryEntry[], schoolId?: string | null): void {
  writeOfflineCache(items, schoolId);
  const uid = auth.currentUser?.uid || null;
  const sid = resolveEffectiveSchoolId(schoolId);
  queryClient.setQueryData([COLLECTION_KEY, uid, sid], items);
  queryClient.setQueriesData({ queryKey: [COLLECTION_KEY] }, items);
}

function sortEntriesDescending(items: OfficialRegistryEntry[]): OfficialRegistryEntry[] {
  return [...items].sort((a, b) => {
    const dateA = a.registrationDate || a.date || '';
    const dateB = b.registrationDate || b.date || '';
    if (dateA !== dateB) return dateB.localeCompare(dateA);
    const numA = String(a.registrationNumber || '');
    const numB = String(b.registrationNumber || '');
    return numB.localeCompare(numA, undefined, { numeric: true });
  });
}

export async function listOfficialRegistryEntries(
  explicitSchoolId?: string | null
): Promise<OfficialRegistryEntry[]> {
  if (!auth.currentUser) {
    return readOfflineCache(explicitSchoolId);
  }

  const candidateIds = Array.from(
    new Set([
      ...(explicitSchoolId && explicitSchoolId !== 'school_001' ? [explicitSchoolId.trim()] : []),
      ...getTargetSchoolIds(),
    ])
  ).filter(Boolean);

  if (candidateIds.length === 0) {
    return [];
  }

  let primaryPath = `schools/${candidateIds[0]}/${COLLECTION_KEY}`;
  try {
    let anySuccess = false;
    for (const sid of candidateIds) {
      primaryPath = `schools/${sid}/${COLLECTION_KEY}`;
      const colRef = collection(db, 'schools', sid, COLLECTION_KEY);
      const snap = await getDocs(query(colRef, limit(QUERY_LIMIT)));
      anySuccess = true;
      if (!snap.empty) {
        const items = sortEntriesDescending(
          snap.docs.map((d) => ({ ...d.data(), id: d.id }) as OfficialRegistryEntry)
        );
        syncCache(items, sid);
        return items;
      }
    }
    if (anySuccess) {
      syncCache([], candidateIds[0]);
      return [];
    }
    return readOfflineCache(candidateIds[0]);
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    if (
      (typeof navigator !== 'undefined' && !navigator.onLine) ||
      errMsg.includes('the client is offline')
    ) {
      return readOfflineCache(candidateIds[0]);
    }
    handleFirestoreError(error, OperationType.LIST, primaryPath);
    return [];
  }
}

export async function createOfficialRegistryEntry(
  explicitSchoolId: string | null | undefined,
  draft: Partial<OfficialRegistryEntry> & { registerCode: OfficialRegisterCode }
): Promise<OfficialRegistryEntry> {
  const sid = resolveEffectiveSchoolId(explicitSchoolId);
  const uid = auth.currentUser?.uid;
  if (!sid || !uid) {
    throw new Error('المستخدم غير مسجل الدخول أو لم يتم تحديد المؤسسة.');
  }

  const safeId = sanitizeOfficialRegistryId(draft.id || `reg_${createHybridId()}`);
  const sanitized = sanitizeOfficialRegistryDraft({
    ...draft,
    id: safeId,
    createdBy: uid,
  });

  const path = `schools/${sid}/${COLLECTION_KEY}/${safeId}`;
  try {
    const docRef = doc(db, 'schools', sid, COLLECTION_KEY, safeId);
    await setDoc(docRef, {
      ...sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const createdItem: OfficialRegistryEntry = {
      ...sanitized,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const existing = readOfflineCache(sid);
    syncCache([createdItem, ...existing.filter((x) => x.id !== safeId)], sid);
    return createdItem;
  } catch (error: unknown) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

export async function updateOfficialRegistryEntry(
  explicitSchoolId: string | null | undefined,
  id: string,
  patch: Partial<OfficialRegistryEntry>
): Promise<void> {
  const sid = resolveEffectiveSchoolId(explicitSchoolId);
  if (!sid || !auth.currentUser) {
    throw new Error('المستخدم غير مسجل الدخول أو لم يتم تحديد المؤسسة.');
  }

  const safeId = sanitizeOfficialRegistryId(id);
  const sanitizedPatch = sanitizeOfficialRegistryUpdatePatch(patch);
  if (Object.keys(sanitizedPatch).length === 0) return;

  const path = `schools/${sid}/${COLLECTION_KEY}/${safeId}`;
  try {
    const docRef = doc(db, 'schools', sid, COLLECTION_KEY, safeId);
    await updateDoc(docRef, {
      ...sanitizedPatch,
      updatedAt: serverTimestamp(),
    });

    const existing = readOfflineCache(sid);
    const updated = existing.map((item) =>
      item.id === safeId ? { ...item, ...sanitizedPatch, updatedAt: new Date().toISOString() } : item
    );
    syncCache(updated, sid);
  } catch (error: unknown) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }
}

export async function deleteOfficialRegistryEntry(
  explicitSchoolId: string | null | undefined,
  id: string
): Promise<void> {
  const sid = resolveEffectiveSchoolId(explicitSchoolId);
  if (!sid || !auth.currentUser) {
    throw new Error('المستخدم غير مسجل الدخول أو لم يتم تحديد المؤسسة.');
  }

  const safeId = sanitizeOfficialRegistryId(id);
  const path = `schools/${sid}/${COLLECTION_KEY}/${safeId}`;
  try {
    const docRef = doc(db, 'schools', sid, COLLECTION_KEY, safeId);
    await deleteDoc(docRef);

    const existing = readOfflineCache(sid);
    syncCache(
      existing.filter((item) => item.id !== safeId),
      sid
    );
  } catch (error: unknown) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

export async function importOfficialRegistryEntriesBatch(
  explicitSchoolId: string | null | undefined,
  entries: Array<Omit<OfficialRegistryEntry, 'createdAt' | 'updatedAt'>>
): Promise<OfficialRegistryEntry[]> {
  if (entries.length === 0) return [];
  const sid = resolveEffectiveSchoolId(explicitSchoolId);
  const uid = auth.currentUser?.uid;
  if (!sid || !uid) {
    throw new Error('المستخدم غير مسجل الدخول أو لم يتم تحديد المؤسسة.');
  }

  const prepared = entries.map((entry) =>
    sanitizeOfficialRegistryDraft({
      ...entry,
      createdBy: uid,
    })
  );

  const path = `schools/${sid}/${COLLECTION_KEY}`;
  try {
    for (let i = 0; i < prepared.length; i += 400) {
      const batch = writeBatch(db);
      const chunk = prepared.slice(i, i + 400);
      for (const item of chunk) {
        const docRef = doc(db, 'schools', sid, COLLECTION_KEY, item.id);
        batch.set(docRef, {
          ...item,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }

    const nowIso = new Date().toISOString();
    const createdList: OfficialRegistryEntry[] = prepared.map((item) => ({
      ...item,
      createdAt: nowIso,
      updatedAt: nowIso,
    }));
    const existing = readOfflineCache(sid);
    const mergedMap = new Map<string, OfficialRegistryEntry>();
    for (const item of createdList) mergedMap.set(item.id, item);
    for (const item of existing) {
      if (!mergedMap.has(item.id)) mergedMap.set(item.id, item);
    }
    const merged = sortEntriesDescending(Array.from(mergedMap.values()));
    syncCache(merged, sid);
    return createdList;
  } catch (error: unknown) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function deleteOfficialRegistryEntriesBatch(
  explicitSchoolId: string | null | undefined,
  ids: string[]
): Promise<number> {
  if (ids.length === 0) return 0;
  const sid = resolveEffectiveSchoolId(explicitSchoolId);
  if (!sid || !auth.currentUser) {
    throw new Error('المستخدم غير مسجل الدخول أو لم يتم تحديد المؤسسة.');
  }

  const safeIds = Array.from(new Set(ids.map((id) => sanitizeOfficialRegistryId(id))));
  const path = `schools/${sid}/${COLLECTION_KEY}`;

  try {
    for (let i = 0; i < safeIds.length; i += 400) {
      const batch = writeBatch(db);
      const chunk = safeIds.slice(i, i + 400);
      for (const safeId of chunk) {
        const docRef = doc(db, 'schools', sid, COLLECTION_KEY, safeId);
        batch.delete(docRef);
      }
      await batch.commit();
    }

    const removedSet = new Set(safeIds);
    const existing = readOfflineCache(sid);
    syncCache(
      existing.filter((item) => !removedSet.has(item.id)),
      sid
    );
    return safeIds.length;
  } catch (error: unknown) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

export async function bulkUpdateOfficialRegistryEntries(
  explicitSchoolId: string | null | undefined,
  ids: string[],
  patch: Partial<OfficialRegistryEntry>
): Promise<number> {
  if (ids.length === 0) return 0;
  const sid = resolveEffectiveSchoolId(explicitSchoolId);
  if (!sid || !auth.currentUser) {
    throw new Error('المستخدم غير مسجل الدخول أو لم يتم تحديد المؤسسة.');
  }

  const sanitizedPatch = sanitizeOfficialRegistryUpdatePatch(patch);
  if (Object.keys(sanitizedPatch).length === 0) return 0;

  const safeIds = Array.from(new Set(ids.map((id) => sanitizeOfficialRegistryId(id))));
  const path = `schools/${sid}/${COLLECTION_KEY}`;

  try {
    for (let i = 0; i < safeIds.length; i += 400) {
      const batch = writeBatch(db);
      const chunk = safeIds.slice(i, i + 400);
      for (const safeId of chunk) {
        const docRef = doc(db, 'schools', sid, COLLECTION_KEY, safeId);
        batch.update(docRef, {
          ...sanitizedPatch,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }

    const updatedSet = new Set(safeIds);
    const nowIso = new Date().toISOString();
    const existing = readOfflineCache(sid);
    syncCache(
      existing.map((item) =>
        updatedSet.has(item.id) ? { ...item, ...sanitizedPatch, updatedAt: nowIso } : item
      ),
      sid
    );
    return safeIds.length;
  } catch (error: unknown) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }
}
