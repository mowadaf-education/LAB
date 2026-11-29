import { doc, getDocs, setDoc, deleteDoc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { auth, db, getUserCollection } from '../../firebase';
import { GlasswareCatalogTemplate } from '../../data/glasswareCatalogData';
import { resolveImageForGlasswareKey } from '../../data/glasswareCatalog';

const BASE_CACHE_KEY = 'glassware_custom_models_v1';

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

export function readLocalCustomGlasswareModels(): GlasswareCatalogTemplate[] {
  if (typeof window === 'undefined') return [];
  try {
    for (const k of getScopedStorageKeys()) {
      const raw = localStorage.getItem(k);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.map(item => ({
            ...item,
            image: item.image || resolveImageForGlasswareKey(item.imageKey),
            isCustom: true,
          }));
        }
      }
    }
  } catch (e) {
    console.warn('Could not read custom glassware models cache:', e);
  }
  return [];
}

function writeLocalCustomGlasswareModels(models: GlasswareCatalogTemplate[]) {
  if (typeof window === 'undefined') return;
  try {
    const primary = getPrimaryStorageKey();
    localStorage.setItem(primary, JSON.stringify(models));
  } catch (e) {
    console.warn('Could not save custom glassware models to localStorage:', e);
  }
}

export async function getCustomGlasswareModels(): Promise<GlasswareCatalogTemplate[]> {
  const local = readLocalCustomGlasswareModels();
  try {
    if (!auth.currentUser) {
      return local;
    }
    const schoolId = getActiveSchoolId() || auth.currentUser.uid;
    const colRef = getUserCollection(schoolId, 'glassware_models');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const fsModels = snap.docs.map(d => {
        const data = d.data() as any;
        return {
          ...data,
          id: d.id,
          image: data.image || resolveImageForGlasswareKey(data.imageKey),
          isCustom: true,
        } as GlasswareCatalogTemplate;
      });
      writeLocalCustomGlasswareModels(fsModels);
      return fsModels;
    }
  } catch (err) {
    console.warn('Firestore read fallback for glassware_models:', err);
  }
  return local;
}

function stripHeavyImageIfNeeded(model: GlasswareCatalogTemplate): Record<string, any> {
  // Keep data-URL thumbnails under Firestore 1MB safety cap (studio 640x480 JPEG is ~35-80KB)
  const safeImage =
    model.image && model.image.startsWith('data:') && model.image.length > 450_000
      ? resolveImageForGlasswareKey(model.imageKey)
      : model.image;

  return {
    id: model.id,
    nameAr: model.nameAr,
    designationFr: model.designationFr,
    type: model.type,
    category: model.category,
    categoryAr: model.categoryAr,
    imageKey: model.imageKey,
    image: safeImage,
    material: model.material,
    capacities: model.capacities,
    defaultCapacity: model.defaultCapacity,
    precisionClass: model.precisionClass,
    thermalResistance: model.thermalResistance,
    primaryUses: model.primaryUses,
    careAndSafety: model.careAndSafety,
    defaultUnit: model.defaultUnit,
    defaultLocation: model.defaultLocation,
    suggestedQuantity: model.suggestedQuantity,
    keywords: model.keywords,
    isCustom: true,
    isAutoDetected: Boolean(model.isAutoDetected),
  };
}

export async function saveCustomGlasswareModel(
  model: GlasswareCatalogTemplate
): Promise<GlasswareCatalogTemplate> {
  const clean: GlasswareCatalogTemplate = {
    ...model,
    image: model.image || resolveImageForGlasswareKey(model.imageKey),
    isCustom: true,
  };

  const existing = readLocalCustomGlasswareModels();
  const next = [clean, ...existing.filter(m => m.id !== clean.id)];
  writeLocalCustomGlasswareModels(next);

  try {
    const schoolId = getActiveSchoolId();
    if (schoolId && auth.currentUser) {
      const docRef = doc(getUserCollection(schoolId, 'glassware_models'), clean.id);
      await setDoc(
        docRef,
        {
          ...stripHeavyImageIfNeeded(clean),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (err) {
    console.warn('Firestore mirror save error in saveCustomGlasswareModel:', err);
  }

  return clean;
}

export async function saveCustomGlasswareModelsBulk(
  models: GlasswareCatalogTemplate[]
): Promise<GlasswareCatalogTemplate[]> {
  if (!models.length) return [];
  const cleanList = models.map(m => ({
    ...m,
    image: m.image || resolveImageForGlasswareKey(m.imageKey),
    isCustom: true,
  }));

  const existing = readLocalCustomGlasswareModels();
  const map = new Map<string, GlasswareCatalogTemplate>();
  existing.forEach(m => map.set(m.id, m));
  cleanList.forEach(m => map.set(m.id, m));
  writeLocalCustomGlasswareModels(Array.from(map.values()));

  try {
    const schoolId = getActiveSchoolId();
    if (schoolId && auth.currentUser) {
      const batch = writeBatch(db);
      cleanList.forEach(m => {
        const docRef = doc(getUserCollection(schoolId, 'glassware_models'), m.id);
        batch.set(
          docRef,
          {
            ...stripHeavyImageIfNeeded(m),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn('Firestore bulk save error in saveCustomGlasswareModelsBulk:', err);
  }

  return cleanList;
}

export async function deleteCustomGlasswareModel(id: string): Promise<void> {
  const existing = readLocalCustomGlasswareModels();
  writeLocalCustomGlasswareModels(existing.filter(m => m.id !== id));

  try {
    const schoolId = getActiveSchoolId();
    if (schoolId && auth.currentUser) {
      const docRef = doc(getUserCollection(schoolId, 'glassware_models'), id);
      await deleteDoc(docRef);
    }
  } catch (err) {
    console.warn('Firestore delete error in deleteCustomGlasswareModel:', err);
  }
}
