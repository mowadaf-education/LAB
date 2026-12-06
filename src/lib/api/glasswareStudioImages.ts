import { doc, getDocs, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { auth, getUserCollection } from '../../firebase';
import type { GlasswareCategoryId } from '../../data/glasswareCatalogData';

export interface GlasswareStudioLibraryItem {
  id: string;
  key: string;
  labelAr: string;
  labelFr: string;
  category: GlasswareCategoryId;
  image: string;
  sourceUrl?: string;
  sourcePageUrl?: string;
  sourceName?: string;
  license?: string;
  createdBy: string;
}

const BASE_CACHE_KEY = 'glassware_studio_images_v1';
const VALID_CATEGORIES: GlasswareCategoryId[] = [
  'heating_mixing',
  'volumetric_measuring',
  'titration_pipetting',
  'tubes_rods',
  'distillation_separation',
  'biology_containers',
  'storage_general',
];

function getActiveSchoolId(): string | null {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('algeria_lab_school_id');
    if (stored && stored !== 'school_001' && stored.trim() !== '') {
      return stored.trim();
    }
  }
  return auth.currentUser?.uid || null;
}

function getScopedStorageKeys(): string[] {
  const keys = new Set<string>();
  const uid = auth.currentUser?.uid;
  const sid = getActiveSchoolId();
  if (uid) keys.add(`${BASE_CACHE_KEY}_${uid}`);
  if (sid) keys.add(`${BASE_CACHE_KEY}_${sid}`);
  keys.add(BASE_CACHE_KEY);
  return Array.from(keys);
}

function getPrimaryStorageKey(): string {
  const uid = auth.currentUser?.uid;
  if (uid) return `${BASE_CACHE_KEY}_${uid}`;
  const sid = getActiveSchoolId();
  return sid ? `${BASE_CACHE_KEY}_${sid}` : BASE_CACHE_KEY;
}

export function sanitizeStudioImageId(raw?: string): string {
  const cleaned = (raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_\-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 120);
  if (cleaned.length >= 2) return cleaned;
  const suffix = Math.random().toString(36).slice(2, 8);
  return `studio_${Date.now()}_${suffix}`;
}

export function readLocalCustomStudioImages(): GlasswareStudioLibraryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    for (const k of getScopedStorageKeys()) {
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((item) => item && item.id && item.image);
      }
    }
  } catch (err) {
    console.warn('Could not read custom studio images cache:', err);
  }
  return [];
}

function writeLocalCustomStudioImages(images: GlasswareStudioLibraryItem[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getPrimaryStorageKey(), JSON.stringify(images));
  } catch (err) {
    console.warn('Could not save custom studio images to localStorage:', err);
  }
}

export async function getCustomStudioImages(): Promise<GlasswareStudioLibraryItem[]> {
  const local = readLocalCustomStudioImages();
  try {
    if (!auth.currentUser) return local;
    const schoolId = getActiveSchoolId() || auth.currentUser.uid;
    const colRef = getUserCollection(schoolId, 'glassware_studio_images');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const list: GlasswareStudioLibraryItem[] = snap.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          key: String(data.key || d.id),
          labelAr: String(data.labelAr || 'صورة مخبرية مضافة'),
          labelFr: String(data.labelFr || ''),
          category: VALID_CATEGORIES.includes(data.category) ? data.category : 'storage_general',
          image: String(data.image || ''),
          ...(data.sourceUrl ? { sourceUrl: String(data.sourceUrl) } : {}),
          ...(data.sourcePageUrl ? { sourcePageUrl: String(data.sourcePageUrl) } : {}),
          ...(data.sourceName ? { sourceName: String(data.sourceName) } : {}),
          ...(data.license ? { license: String(data.license) } : {}),
          createdBy: String(data.createdBy || auth.currentUser?.uid || 'local'),
        };
      });
      writeLocalCustomStudioImages(list);
      return list;
    }
  } catch (err) {
    console.warn('Firestore read fallback for glassware_studio_images:', err);
  }
  return local;
}

export async function saveCustomStudioImage(input: {
  id?: string;
  labelAr: string;
  labelFr?: string;
  category?: GlasswareCategoryId;
  image: string;
  sourceUrl?: string;
  sourcePageUrl?: string;
  sourceName?: string;
  license?: string;
}): Promise<GlasswareStudioLibraryItem> {
  const safeImage = String(input.image || '').trim();
  if (safeImage.length < 10) {
    throw new Error('صورة الاستوديو غير صالحة للحفظ.');
  }
  if (safeImage.length > 445_000) {
    throw new Error('حجم الصورة كبير جداً للحفظ في المكتبة. يرجى اختيار صورة أخرى.');
  }

  const id = sanitizeStudioImageId(input.id || `studio_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const safeCategory: GlasswareCategoryId =
    input.category && VALID_CATEGORIES.includes(input.category) ? input.category : 'storage_general';

  const record: GlasswareStudioLibraryItem = {
    id,
    key: id,
    labelAr: (input.labelAr || '').trim().slice(0, 180) || 'صورة مخبرية معتمدة',
    labelFr: (input.labelFr || '').trim().slice(0, 180),
    category: safeCategory,
    image: safeImage,
    createdBy: auth.currentUser?.uid || 'local',
    ...(input.sourceUrl?.trim() ? { sourceUrl: input.sourceUrl.trim().slice(0, 1024) } : {}),
    ...(input.sourcePageUrl?.trim() ? { sourcePageUrl: input.sourcePageUrl.trim().slice(0, 1024) } : {}),
    ...(input.sourceName?.trim() ? { sourceName: input.sourceName.trim().slice(0, 120) } : {}),
    ...(input.license?.trim() ? { license: input.license.trim().slice(0, 120) } : {}),
  };

  const existing = readLocalCustomStudioImages();
  const next = [record, ...existing.filter((item) => item.id !== record.id)];
  writeLocalCustomStudioImages(next);

  try {
    const schoolId = getActiveSchoolId();
    if (schoolId && auth.currentUser) {
      const docRef = doc(getUserCollection(schoolId, 'glassware_studio_images'), record.id);
      const firestorePayload: Record<string, any> = {
        id: record.id,
        key: record.key,
        labelAr: record.labelAr,
        labelFr: record.labelFr,
        category: record.category,
        image: record.image,
        createdBy: record.createdBy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (record.sourceUrl) firestorePayload.sourceUrl = record.sourceUrl;
      if (record.sourcePageUrl) firestorePayload.sourcePageUrl = record.sourcePageUrl;
      if (record.sourceName) firestorePayload.sourceName = record.sourceName;
      if (record.license) firestorePayload.license = record.license;

      await setDoc(docRef, firestorePayload);
    }
  } catch (err) {
    console.warn('Firestore save warning in saveCustomStudioImage:', err);
  }

  return record;
}

export async function deleteCustomStudioImage(id: string): Promise<void> {
  const existing = readLocalCustomStudioImages();
  writeLocalCustomStudioImages(existing.filter((item) => item.id !== id));

  try {
    const schoolId = getActiveSchoolId();
    if (schoolId && auth.currentUser) {
      const docRef = doc(getUserCollection(schoolId, 'glassware_studio_images'), id);
      await deleteDoc(docRef);
    }
  } catch (err) {
    console.warn('Firestore delete warning in deleteCustomStudioImage:', err);
  }
}
