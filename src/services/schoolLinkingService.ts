import { auth, db } from '../firebase';
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { RegisteredSchool, RegisteredSchoolSummary } from '../types/school';
import {
  resolveExpressApiUrl,
  shouldAttemptConfiguredExpressApi,
} from '../utils/aiEndpointUtils';

/**
 * Normalizes Arabic text for flexible matching across variations in spelling,
 * hamzas, taa marbuta, and diacritics.
 */
export function normalizeArabicText(text: string): string {
  if (!text) return '';
  return text
    // Remove diacritics (tashkeel)
    .replace(/[\u064B-\u065F\u0670]/g, '')
    // Normalize Alefs
    .replace(/[أإآ]/g, 'ا')
    // Normalize Taa Marbuta
    .replace(/ة/g, 'ه')
    // Normalize Yaa / Alef Maksura
    .replace(/[ى]/g, 'ي')
    // Replace hyphens and special punctuation with spaces
    .replace(/[_\-–—/\\,.،؛:()[\]{}'"]/g, ' ')
    // Collapse multiple spaces
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Extracts a 2-digit wilaya code from strings like "16 - الجزائر" or "31 - وهران"
 */
export function extractWilayaCode(wilaya: string): string {
  if (!wilaya) return '00';
  const match = wilaya.match(/^(\d{1,2})/);
  if (match) {
    return match[1].padStart(2, '0');
  }
  return '00';
}

/**
 * Deterministic hash to convert Arabic names into clean, URL-safe Firestore IDs
 */
function simpleArabicSlug(name: string): string {
  const norm = normalizeArabicText(name);
  
  // Transliterate common words for cleaner readable IDs
  const slug = norm
    .replace(/\bمتوسطه\b/g, 'cem')
    .replace(/\bثانويه\b/g, 'lyc')
    .replace(/\bمتقن\b/g, 'tech')
    .replace(/\bمدرسه\b/g, 'ecole')
    .replace(/\bالطاهر\b/g, 'taher')
    .replace(/\bالشهيد\b/g, 'chahid')
    .replace(/\bالاخوه\b/g, 'freres')
    .replace(/\bابن\b/g, 'ibn')
    .replace(/\bبن\b/g, 'ben');

  // Convert non-ascii to hex-safe slug or hash
  const asciiSlug = slug.replace(/[^a-zA-Z0-9\s]/g, '').trim().replace(/\s+/g, '_');
  
  // Calculate deterministic numeric hash of the normalized Arabic string
  let hash = 0;
  for (let i = 0; i < norm.length; i++) {
    hash = ((hash << 5) - hash) + norm.charCodeAt(i);
    hash |= 0;
  }
  const positiveHash = Math.abs(hash).toString(36);

  if (asciiSlug.length > 2) {
    return `${asciiSlug.substring(0, 24)}_${positiveHash}`;
  }
  return `school_${positiveHash}`;
}

/**
 * Generates a deterministic canonical school ID.
 * Example: "ثانوية الأمير عبد القادر" + "16 - الجزائر" -> "sch_16_lyc_..."
 */
export function generateCanonicalSchoolId(schoolName: string, wilaya: string): string {
  const wilayaCode = extractWilayaCode(wilaya);
  const slug = simpleArabicSlug(schoolName);
  return `sch_${wilayaCode}_${slug}`;
}

async function fetchRegisteredSchoolsPage(params: {
  wilaya?: string;
  q?: string;
  page?: number;
  limit?: number;
}): Promise<{ schools: RegisteredSchoolSummary[]; hasMore: boolean }> {
  if (!shouldAttemptConfiguredExpressApi()) {
    return { schools: [], hasMore: false };
  }
  const currentUser = auth.currentUser;
  const token = currentUser ? await currentUser.getIdToken().catch(() => '') : '';
  const qs = new URLSearchParams();
  if (params.wilaya) qs.set('wilaya', params.wilaya);
  if (params.q) qs.set('q', params.q);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));

  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const resp = await fetch(resolveExpressApiUrl(`/api/schools/registered?${qs.toString()}`), {
    credentials: 'include',
    headers,
  });
  if (!resp.ok) {
    return { schools: [], hasMore: false };
  }
  const data = (await resp.json()) as {
    schools?: RegisteredSchoolSummary[];
    hasMore?: boolean;
  };
  return {
    schools: Array.isArray(data.schools) ? data.schools : [],
    hasMore: Boolean(data.hasMore),
  };
}

/**
 * Searches Firestore for an existing registered school by canonical ID (get),
 * falling back to the authenticated /api/schools/registered server search.
 */
export async function findRegisteredSchool(
  schoolName: string,
  wilaya: string
): Promise<RegisteredSchoolSummary | null> {
  if (!schoolName || !wilaya) return null;

  try {
    const canonicalId = generateCanonicalSchoolId(schoolName, wilaya);
    const docRef = doc(db, 'registered_schools', canonicalId);
    const snap = await getDoc(docRef);

    if (snap.exists()) {
      const data = snap.data() as Partial<RegisteredSchool>;
      return {
        id: snap.id,
        name: data.name || schoolName.trim(),
        wilaya: data.wilaya || wilaya.trim(),
      };
    }

    // Secondary lookup via authenticated server endpoint (minimal non-PII fields)
    const normalized = normalizeArabicText(schoolName);
    const { schools } = await fetchRegisteredSchoolsPage({
      wilaya: wilaya.trim(),
      q: schoolName.trim(),
      page: 1,
      limit: 25,
    });

    for (const candidate of schools) {
      if (
        normalizeArabicText(candidate.name || '') === normalized ||
        candidate.name.trim() === schoolName.trim()
      ) {
        return candidate;
      }
    }
  } catch (err) {
    console.warn('Error in findRegisteredSchool:', err);
  }

  return null;
}

/**
 * Retrieves paginated registered school summaries (id, name, wilaya) via the authenticated API.
 */
export async function getAllRegisteredSchools(options?: {
  page?: number;
  limit?: number;
  wilaya?: string;
  q?: string;
}): Promise<RegisteredSchoolSummary[]> {
  try {
    const { schools } = await fetchRegisteredSchoolsPage({
      page: options?.page ?? 1,
      limit: options?.limit ?? 25,
      wilaya: options?.wilaya,
      q: options?.q,
    });
    return schools;
  } catch (err) {
    console.warn('Could not fetch registered schools:', err);
    return [];
  }
}

/**
 * Saves or updates a registered school (e.g. from the Director onboarding wizard)
 */
export async function saveOrUpdateRegisteredSchool(schoolData: {
  name: string;
  wilaya: string;
  commune: string;
  directorate: string;
  educationLevel: 'CEM' | 'Lycée' | 'Autre';
  academicYear?: string;
  directorUid: string;
  directorName: string;
  directorEmail: string;
  phone?: string;
  address?: string;
  logoUrl?: string;
}): Promise<RegisteredSchool> {
  const schoolId = generateCanonicalSchoolId(schoolData.name, schoolData.wilaya);
  const normalizedName = normalizeArabicText(schoolData.name);
  const wilayaCode = extractWilayaCode(schoolData.wilaya);
  const now = new Date().toISOString();

  const record: RegisteredSchool = {
    id: schoolId,
    name: schoolData.name.trim(),
    normalizedName,
    educationLevel: schoolData.educationLevel,
    directorate: schoolData.directorate.trim(),
    wilaya: schoolData.wilaya.trim(),
    wilayaCode,
    commune: schoolData.commune.trim(),
    address: schoolData.address || '',
    phone: schoolData.phone || '',
    email: schoolData.directorEmail || '',
    academicYear: schoolData.academicYear || '2026/2027',
    directorUid: schoolData.directorUid,
    directorName: schoolData.directorName,
    directorEmail: schoolData.directorEmail,
    logoUrl: schoolData.logoUrl || '',
    createdAt: now,
    updatedAt: now,
    status: 'active'
  };

  // 1. Save in registered_schools collection
  await setDoc(doc(db, 'registered_schools', schoolId), {
    ...record,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  }, { merge: true });

  // 2. Mirror into schools/{schoolId}/profile & settings/{schoolId}
  try {
    await setDoc(doc(db, 'schools', schoolId, 'profile', 'info'), {
      ...record,
      updatedAt: serverTimestamp()
    }, { merge: true });

    await setDoc(doc(db, 'settings', schoolId), {
      schoolId,
      schoolName: record.name,
      directorateName: record.directorate,
      wilaya: record.wilaya,
      commune: record.commune,
      academicYear: record.academicYear,
      schoolLogo: record.logoUrl || '',
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (mirrorErr) {
    console.warn('Mirroring school profile warning:', mirrorErr);
  }

  // 3. Update the Director's user record in users/{directorUid} and settings/{directorUid}
  try {
    await setDoc(doc(db, 'users', schoolData.directorUid), {
      schoolId,
      institution: record.name,
      wilaya: record.wilaya,
      commune: record.commune,
      educationLevel: record.educationLevel,
      hasCompletedSchoolSetup: true,
      updatedAt: serverTimestamp()
    }, { merge: true });

    await setDoc(doc(db, 'settings', schoolData.directorUid), {
      schoolId,
      schoolName: record.name,
      directorateName: record.directorate,
      wilaya: record.wilaya,
      commune: record.commune,
      academicYear: record.academicYear,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (uErr) {
    console.warn('Updating director user doc warning:', uErr);
  }

  // 4. Update localStorage safely and broadcast changes
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem('algeria_lab_school_id', schoolId);
      window.localStorage.setItem('algeria_lab_school_name', record.name);
      window.localStorage.setItem('algeria_lab_directorate', record.directorate);
      window.localStorage.setItem('algeria_lab_commune', record.commune);
      window.localStorage.setItem('algeria_lab_academic_year', record.academicYear);
      if (record.logoUrl) {
        window.localStorage.setItem('algeria_lab_school_logo', record.logoUrl);
      }
    } catch {
      // Ignore restricted storage write errors
    }
    window.dispatchEvent(new Event('school_changed'));
    window.dispatchEvent(new Event('storage'));
  }

  return record;
}

/**
 * Links a staff member (teacher, censor, lab manager, economist) to the school database
 */
export async function linkStaffMemberToSchool(
  uid: string,
  schoolName: string,
  wilaya: string,
  _role: string
): Promise<string> {
  const matched = await findRegisteredSchool(schoolName, wilaya);
  const targetSchoolId = matched ? matched.id : generateCanonicalSchoolId(schoolName, wilaya);

  try {
    await setDoc(doc(db, 'users', uid), {
      schoolId: targetSchoolId,
      institution: schoolName.trim(),
      wilaya: wilaya.trim(),
      updatedAt: serverTimestamp()
    }, { merge: true });

    await setDoc(doc(db, 'settings', uid), {
      schoolId: targetSchoolId,
      schoolName: schoolName.trim(),
      wilaya: wilaya.trim(),
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    console.warn('Could not link staff member to school:', err);
  }

  return targetSchoolId;
}
