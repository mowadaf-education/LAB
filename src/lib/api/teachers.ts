import { Teacher } from '../../types/teachers';
import { queryClient } from '../queryClient';
import { db, auth, getUserCollection } from '../../firebase';
import { writeBatch, doc, getDocs, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { normalizeTeacherCode } from '../../utils/teacherCode';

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

function getOfflineCacheKey(): string {
  const uid = auth.currentUser?.uid;
  return uid ? `offline_cache_${uid}_teachers` : 'offline_cache_teachers';
}

function getOfflineCache(): Teacher[] {
  try {
    const raw = localStorage.getItem(getOfflineCacheKey()) ?? localStorage.getItem('offline_cache_teachers');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setOfflineCache(items: Teacher[]) {
  try {
    localStorage.setItem(getOfflineCacheKey(), JSON.stringify(items));
  } catch (e) {
    console.warn('Could not save teachers to localStorage', e);
  }
}

function syncQueryCache(items: Teacher[]) {
  setOfflineCache(items);
  queryClient.setQueryData(['teachers', auth.currentUser?.uid], items);
  queryClient.setQueriesData({ queryKey: ['teachers'] }, items);
}

export { normalizeTeacherCode };

async function syncTeacherClaimDoc(teacher: Partial<Teacher>, schoolId: string): Promise<void> {
  const normalizedCode = normalizeTeacherCode(teacher.functionalCode || teacher.id);
  if (!normalizedCode || normalizedCode.length < 2 || !auth.currentUser) return;
  try {
    const claimRef = doc(db, 'teacher_claims', normalizedCode);
    await setDoc(
      claimRef,
      stripUndefined({
        code: normalizedCode,
        functionalCode: teacher.functionalCode || normalizedCode,
        schoolId,
        teacherId: teacher.id || normalizedCode,
        name: teacher.name || `${teacher.firstName || ''} ${teacher.lastName || ''}`.trim() || 'أستاذ',
        subject: teacher.subject || '',
        rank: teacher.rank || '',
        levels: Array.isArray(teacher.levels) ? teacher.levels : [],
        institution: typeof window !== 'undefined' ? (localStorage.getItem('algeria_lab_school_name') || '') : '',
        updatedAt: serverTimestamp(),
      }),
      { merge: true }
    );
  } catch (err) {
    console.warn('Notice syncing teacher claim index:', err);
  }
}

export const getTeachers = async (): Promise<Teacher[]> => {
  if (!auth.currentUser) {
    return [];
  }

  try {
    const schoolId = getActiveSchoolId() || auth.currentUser.uid;
    const colRef = getUserCollection(schoolId, 'teachers');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Teacher[];
      setOfflineCache(items);
      return items;
    }
    if (schoolId !== auth.currentUser.uid) {
      const uidSnap = await getDocs(getUserCollection(auth.currentUser.uid, 'teachers'));
      if (!uidSnap.empty) {
        const items = uidSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as Teacher[];
        setOfflineCache(items);
        return items;
      }
    }
    return [];
  } catch (fsErr) {
    console.warn('Firestore error in getTeachers:', fsErr);
  }

  return getOfflineCache();
};

export const createTeacher = async (data: Partial<Teacher>): Promise<Teacher> => {
  const savedTeacher = {
    ...data,
    id:
      data.id ||
      (typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2, 11)),
  } as Teacher;

  if (auth.currentUser) {
    const schoolId = getActiveSchoolId() || auth.currentUser.uid;
    const docRef = doc(getUserCollection(schoolId, 'teachers'), savedTeacher.id);
    await setDoc(
      docRef,
      { ...stripUndefined(savedTeacher), createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
      { merge: true }
    );
    await syncTeacherClaimDoc(savedTeacher, schoolId);
  }

  const existing = getOfflineCache();
  const updated = [savedTeacher, ...existing.filter((e) => e.id !== savedTeacher.id)];
  syncQueryCache(updated);
  return savedTeacher;
};

export const updateTeacher = async (id: string, data: Partial<Teacher>): Promise<Teacher> => {
  const cleaned = stripUndefined(data);
  const updatedTeacher: Teacher = { id, ...cleaned } as Teacher;

  if (auth.currentUser) {
    const schoolId = getActiveSchoolId() || auth.currentUser.uid;
    const docRef = doc(getUserCollection(schoolId, 'teachers'), id);
    await setDoc(docRef, { ...cleaned, updatedAt: serverTimestamp() }, { merge: true });
    await syncTeacherClaimDoc(updatedTeacher, schoolId);
  }

  const existing = getOfflineCache();
  const updated = existing.map((e) => (e.id === id ? { ...e, ...updatedTeacher } : e));
  syncQueryCache(updated);
  return updatedTeacher;
};

export const deleteTeacher = async (id: string): Promise<void> => {
  if (auth.currentUser) {
    const schoolId = getActiveSchoolId() || auth.currentUser.uid;
    const docRef = doc(getUserCollection(schoolId, 'teachers'), id);
    await deleteDoc(docRef);
  }

  const existing = getOfflineCache();
  syncQueryCache(existing.filter((e) => e.id !== id));
};

export const deleteTeachersBulk = async (ids: string[]): Promise<void> => {
  if (!ids || ids.length === 0) return;
  const idSet = new Set(ids);

  const currentUser = auth.currentUser;
  if (currentUser) {
    const schoolId = getActiveSchoolId() || currentUser.uid;
    for (let i = 0; i < ids.length; i += 400) {
      const chunk = ids.slice(i, i + 400);
      const batch = writeBatch(db);
      chunk.forEach((id) => {
        const docRef = doc(getUserCollection(schoolId, 'teachers'), id);
        batch.delete(docRef);
      });
      await batch.commit();
    }
  }

  const existing = getOfflineCache();
  syncQueryCache(existing.filter((e) => !idSet.has(e.id)));
};

export const createTeachersBulk = async (items: Partial<Teacher>[]): Promise<Teacher[]> => {
  const formatted = items.map((item) => ({
    ...item,
    firstName: item.firstName || '',
    lastName: item.lastName || '',
    name: item.name || `${item.firstName || ''} ${item.lastName || ''}`.trim() || '',
    levels: Array.isArray(item.levels) ? item.levels : [],
    id:
      item.id ||
      (typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2, 11)),
  })) as Teacher[];

  const currentUser = auth.currentUser;
  if (currentUser) {
    const schoolId = getActiveSchoolId() || currentUser.uid;
    for (let i = 0; i < formatted.length; i += 400) {
      const chunk = formatted.slice(i, i + 400);
      const batch = writeBatch(db);
      chunk.forEach((item) => {
        const docRef = doc(getUserCollection(schoolId, 'teachers'), item.id);
        batch.set(
          docRef,
          {
            ...stripUndefined(item),
            updatedAt: serverTimestamp(),
            createdAt: serverTimestamp(),
          },
          { merge: true }
        );
        const code = normalizeTeacherCode(item.functionalCode || item.id);
        if (code && code.length >= 2) {
          batch.set(
            doc(db, 'teacher_claims', code),
            stripUndefined({
              code,
              functionalCode: item.functionalCode || code,
              schoolId,
              teacherId: item.id,
              name: item.name,
              subject: item.subject || '',
              rank: item.rank || '',
              levels: Array.isArray(item.levels) ? item.levels : [],
              updatedAt: serverTimestamp(),
            }),
            { merge: true }
          );
        }
      });
      await batch.commit();
    }
  }

  const existing = getOfflineCache();
  const existingMap = new Map(existing.map((e) => [e.id, e]));
  formatted.forEach((f) => existingMap.set(f.id, f));
  const merged = Array.from(existingMap.values());
  syncQueryCache(merged);

  return formatted;
};
