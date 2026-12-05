import * as XLSX from 'xlsx';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, getUserCollection, handleFirestoreError, isProjectOwner, OperationType } from '../firebase';
import { queryClient } from '../lib/queryClient';
import { fileToDataUrl, saveFileToIndexedDB } from '../lib/fileStorage';
import {
  ALL_PROJECT_SECTIONS,
  BACKUP_COLLECTIONS,
  buildExcelWorkbook,
  normalizeFirestoreValue,
  parseBackupFile,
  ParsedBackupPayload,
  stripUndefined,
} from '../utils/backupWorkbook';

export const SAFE_LOCAL_STORAGE_KEYS = [
  'algeria_lab_print_settings',
  'algeria_lab_school_name',
  'algeria_lab_directorate',
  'algeria_lab_commune',
  'algeria_lab_academic_year',
  'algeria_lab_academic_year_mode',
  'algeria_lab_fiscal_year',
  'algeria_lab_fiscal_year_mode',
  'algeria_lab_job_title',
  'algeria_lab_statutory_grade',
  'algeria_lab_grade_name',
  'algeria_lab_education_level',
  'algeria_lab_school_logo',
  'algeria_lab_category',
  'algeria_lab_corps',
  'algeria_lab_grade_code',
  'mekhbari_activity_print_prefs',
  'local_admin_documents',
  'school_directory_wilayas',
  'theme',
  'current_teacher_profile',
] as const;

const SAFE_LOCAL_STORAGE_KEY_SET = new Set<string>(SAFE_LOCAL_STORAGE_KEYS);

const ALLOWED_USER_ROLES = new Set(['director', 'censor', 'teacher', 'lab_manager', 'economist']);

/**
 * Strips privileged fields blocked by Firestore security rules before writing settings/{id}.
 */
export function sanitizeSettingsForRestore(data: Record<string, any>): Record<string, any> {
  const clean = stripUndefined({ ...data });
  delete clean.id;
  delete clean.isAdmin;
  delete clean.roleOverride;
  delete clean.disabled;
  if (typeof clean.role === 'string' && ['admin', 'Admin'].includes(clean.role.trim())) {
    delete clean.role;
  }
  return clean;
}

/**
 * Strips privileged fields blocked by Firestore security rules before updating users/{uid}.
 */
export function sanitizeUserProfileForRestore(data: Record<string, any>): Record<string, any> {
  const clean = stripUndefined({ ...data });
  delete clean.id;
  delete clean.uid;
  delete clean.email;
  delete clean.isAdmin;
  delete clean.roleOverride;
  delete clean.disabled;
  if (clean.role !== undefined && !ALLOWED_USER_ROLES.has(String(clean.role))) {
    delete clean.role;
  }
  return clean;
}

export interface ProjectMetaInput {
  schoolId: string;
  schoolName: string;
  directorate: string;
  academicYear: string;
  exportedBy?: string;
}

export interface ComprehensiveProjectSnapshot {
  _meta: {
    version: string;
    schoolId: string;
    schoolName: string;
    directorate: string;
    academicYear: string;
    exportedAt: string;
    exportedBy: string;
    collectionsCount: number;
    totalRecords: number;
    includesBlobs: boolean;
    includesLocalFiles: boolean;
  };
  collections: Record<string, Record<string, any>[]>;
  extraSections: Record<string, Record<string, any>[]>;
  blobChunks: Record<string, Record<string, any>[]>;
  localPreferences: Record<string, string>;
  _localFiles: Array<{
    id: string;
    name: string;
    type: string;
    size: number;
    updatedAt?: number;
    dataUrl: string;
  }>;
}

export interface RestoreSummary {
  totalWritten: number;
  sectionsUpdated: number;
  collectionsCount: number;
  localPrefsRestored: number;
  localFilesRestored: number;
  skippedExisting: number;
  warnings: string[];
}

function isPermissionError(err: unknown): boolean {
  const code = String((err as any)?.code || '').toLowerCase();
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return code.includes('permission-denied') || msg.includes('missing or insufficient permissions');
}

function readOfflineCache(colId: string, schoolId: string, uid?: string | null): Record<string, any>[] {
  if (typeof window === 'undefined') return [];
  const candidateKeys = [
    uid ? `offline_cache_${uid}_${colId}` : null,
    schoolId ? `offline_cache_${schoolId}_${colId}` : null,
    `offline_cache_${colId}`,
  ].filter(Boolean) as string[];

  for (const key of candidateKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item) => normalizeFirestoreValue(item));
        }
      }
    } catch {
      // Ignore malformed cache
    }
  }
  return [];
}

function clearOfflineCachesForCollection(colId: string, schoolId: string, uid?: string | null) {
  if (typeof window === 'undefined') return;
  const candidateKeys = [
    uid ? `offline_cache_${uid}_${colId}` : null,
    schoolId ? `offline_cache_${schoolId}_${colId}` : null,
    `offline_cache_${colId}`,
  ].filter(Boolean) as string[];

  for (const key of candidateKeys) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage error
    }
  }
}

async function readAuthorizedScopes(schoolId: string): Promise<{
  uid: string;
  targetWriteScope: string;
  readScopes: string[];
}> {
  if (typeof auth.authStateReady === 'function') {
    await auth.authStateReady();
  }
  const user = auth.currentUser;
  if (!user) {
    throw new Error('يجب تسجيل الدخول قبل تصدير أو استيراد بيانات المشروع.');
  }

  let userDocSchoolId: string | null = null;
  try {
    const userSnap = await getDoc(doc(db, 'users', user.uid));
    if (userSnap.exists()) {
      const rawSchool = userSnap.data()?.schoolId;
      if (typeof rawSchool === 'string' && rawSchool.trim() !== '') {
        userDocSchoolId = rawSchool.trim();
      }
    }
  } catch (err) {
    if (isPermissionError(err)) {
      handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
    }
  }

  const cleanPassedSchool =
    schoolId && schoolId !== 'school_001' && schoolId.trim() !== '' ? schoolId.trim() : null;

  const owner = isProjectOwner(user);
  const authorizedScopes = new Set<string>();

  if (owner && cleanPassedSchool) {
    authorizedScopes.add(cleanPassedSchool);
  } else if (cleanPassedSchool && (cleanPassedSchool === user.uid || cleanPassedSchool === userDocSchoolId)) {
    authorizedScopes.add(cleanPassedSchool);
  }

  if (userDocSchoolId) {
    authorizedScopes.add(userDocSchoolId);
  }
  authorizedScopes.add(user.uid);

  const scopeList = Array.from(authorizedScopes);
  const targetWriteScope = userDocSchoolId || (owner && cleanPassedSchool) || user.uid;

  return {
    uid: user.uid,
    targetWriteScope,
    readScopes: scopeList,
  };
}

async function readIndexedDbLocalFiles(): Promise<ComprehensiveProjectSnapshot['_localFiles']> {
  if (typeof window === 'undefined' || !window.indexedDB) return [];

  try {
    const dbConn = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = window.indexedDB.open('LabOfflineFilesDB', 1);
      req.onupgradeneeded = (event) => {
        const idb = (event.target as IDBOpenDBRequest).result;
        if (!idb.objectStoreNames.contains('files_store')) {
          idb.createObjectStore('files_store', { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });

    const records = await new Promise<any[]>((resolve) => {
      try {
        const tx = dbConn.transaction('files_store', 'readonly');
        const store = tx.objectStore('files_store');
        const getAllReq = store.getAll();
        getAllReq.onsuccess = () => resolve(Array.isArray(getAllReq.result) ? getAllReq.result : []);
        getAllReq.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });

    const results: ComprehensiveProjectSnapshot['_localFiles'] = [];
    for (const rec of records) {
      if (!rec?.id || !rec?.blob) continue;
      try {
        const dataUrl = await fileToDataUrl(rec.blob);
        results.push({
          id: String(rec.id),
          name: String(rec.name || 'file'),
          type: String(rec.type || 'application/octet-stream'),
          size: Number(rec.size || rec.blob.size || 0),
          updatedAt: typeof rec.updatedAt === 'number' ? rec.updatedAt : Date.now(),
          dataUrl,
        });
      } catch {
        // Skip unreadable blob entry
      }
    }
    return results;
  } catch {
    return [];
  }
}

function readSafeLocalPreferences(): Record<string, string> {
  const prefs: Record<string, string> = {};
  if (typeof window === 'undefined') return prefs;
  for (const key of SAFE_LOCAL_STORAGE_KEYS) {
    try {
      const val = localStorage.getItem(key);
      if (val !== null) {
        prefs[key] = val;
      }
    } catch {
      // Ignore storage access errors
    }
  }
  return prefs;
}

/**
 * Reads ALL data across the entire project without exception:
 * - All 28 school subcollections (with UID + schoolId merge + offline fallback)
 * - User-scoped top-level collections (`user_admin_documents`, `support_tickets`, `purchase_requests`, `stored_blobs` + chunks)
 * - Settings (`settings/{schoolId}`, `settings/{uid}`, `registered_schools/{schoolId}`, `users/{uid}`)
 * - Local browser preferences (`localStorage`) & offline IndexedDB files
 */
export async function collectComprehensiveProjectSnapshot(
  meta: ProjectMetaInput,
  options: { includeBinaryChunks?: boolean; onProgress?: (processed: number, total: number, label: string) => void } = {}
): Promise<ComprehensiveProjectSnapshot> {
  const { uid, targetWriteScope, readScopes } = await readAuthorizedScopes(meta.schoolId);
  const includeBinary = options.includeBinaryChunks !== false;

  const collections: Record<string, Record<string, any>[]> = {};
  const extraSections: Record<string, Record<string, any>[]> = {};
  const blobChunks: Record<string, Record<string, any>[]> = {};

  const totalSteps = BACKUP_COLLECTIONS.length + 6;
  let step = 0;

  // 1. Fetch all 28 school subcollections
  await Promise.all(
    BACKUP_COLLECTIONS.map(async (colMeta) => {
      const merged = new Map<string, Record<string, any>>();
      let anyResponded = false;

      for (const scopeId of readScopes) {
        const path = `schools/${scopeId}/${colMeta.id}`;
        try {
          const snap = await getDocs(getUserCollection(scopeId, colMeta.id));
          anyResponded = true;
          for (const d of snap.docs) {
            if (!merged.has(d.id)) {
              merged.set(d.id, {
                id: d.id,
                ...normalizeFirestoreValue(d.data()),
              });
            }
          }
        } catch (err) {
          if (isPermissionError(err) && scopeId === uid) {
            handleFirestoreError(err, OperationType.LIST, path);
          }
        }
      }

      if (merged.size > 0) {
        collections[colMeta.id] = Array.from(merged.values());
      } else if (!anyResponded) {
        collections[colMeta.id] = readOfflineCache(colMeta.id, targetWriteScope, uid);
      } else {
        collections[colMeta.id] = [];
      }

      step++;
      options.onProgress?.(step, totalSteps, `جاري جمع ${colMeta.label}...`);
    })
  );

  // 2. Top-level user-scoped collections (`user_admin_documents`, `support_tickets`, `purchase_requests`)
  const userTopCollections: Array<{ id: string; ownerField: 'userId' | 'ownerId' }> = [
    { id: 'user_admin_documents', ownerField: 'userId' },
    { id: 'support_tickets', ownerField: 'userId' },
    { id: 'purchase_requests', ownerField: 'userId' },
    { id: 'stored_blobs', ownerField: 'ownerId' },
  ];

  for (const { id: colId, ownerField } of userTopCollections) {
    try {
      const q = query(collection(db, colId), where(ownerField, '==', uid));
      const snap = await getDocs(q);
      extraSections[colId] = snap.docs.map((d) => ({
        id: d.id,
        ...normalizeFirestoreValue(d.data()),
      }));

      if (colId === 'stored_blobs' && includeBinary && snap.docs.length > 0) {
        for (const blobDoc of snap.docs) {
          try {
            const chunksSnap = await getDocs(
              query(collection(db, `stored_blobs/${blobDoc.id}/chunks`), orderBy('index', 'asc'))
            );
            if (!chunksSnap.empty) {
              blobChunks[blobDoc.id] = chunksSnap.docs.map((c) => ({
                id: c.id,
                ...normalizeFirestoreValue(c.data()),
              }));
            }
          } catch {
            // Skip unreadable chunks if offline
          }
        }
      }
    } catch (err) {
      if (isPermissionError(err)) {
        handleFirestoreError(err, OperationType.LIST, colId);
      }
      extraSections[colId] = [];
    }
    step++;
    options.onProgress?.(step, totalSteps, `جاري جمع ${colId}...`);
  }

  // 3. Settings & School Registry Singleton Records
  const settingsRecords: Record<string, any>[] = [];
  const singletonTargets: Array<{ targetType: string; pathCol: string; docId: string }> = [
    { targetType: 'user_settings', pathCol: 'settings', docId: uid },
    ...(targetWriteScope !== uid
      ? [{ targetType: 'school_settings', pathCol: 'settings', docId: targetWriteScope }]
      : []),
    { targetType: 'registered_school', pathCol: 'registered_schools', docId: targetWriteScope },
    { targetType: 'user_profile', pathCol: 'users', docId: uid },
  ];

  for (const target of singletonTargets) {
    try {
      const snap = await getDoc(doc(db, target.pathCol, target.docId));
      if (snap.exists()) {
        const norm = normalizeFirestoreValue(snap.data());
        settingsRecords.push({
          id: `${target.pathCol}__${target.docId}`,
          _targetCollection: target.pathCol,
          _targetDocId: target.docId,
          _recordType: target.targetType,
          ...norm,
        });
      }
    } catch (err) {
      if (isPermissionError(err) && target.docId === uid) {
        handleFirestoreError(err, OperationType.GET, `${target.pathCol}/${target.docId}`);
      }
    }
  }
  extraSections.settings_records = settingsRecords;

  // 4. Safe localStorage preferences & IndexedDB offline files
  const localPreferences = readSafeLocalPreferences();
  extraSections.local_preferences = Object.entries(localPreferences).map(([key, value]) => ({
    id: key,
    key,
    value,
  }));

  const localFiles = includeBinary ? await readIndexedDbLocalFiles() : [];
  step += 2;
  options.onProgress?.(totalSteps, totalSteps, 'تم تجميع كافة بيانات المشروع');

  let totalRecords = 0;
  Object.values(collections).forEach((rows) => {
    totalRecords += rows.length;
  });
  Object.values(extraSections).forEach((rows) => {
    totalRecords += rows.length;
  });

  return {
    _meta: {
      version: '3.0-comprehensive',
      schoolId: targetWriteScope,
      schoolName: meta.schoolName,
      directorate: meta.directorate,
      academicYear: meta.academicYear,
      exportedAt: new Date().toISOString(),
      exportedBy:
        meta.exportedBy ||
        auth.currentUser?.email ||
        'lab_manager',
      collectionsCount: ALL_PROJECT_SECTIONS.length,
      totalRecords,
      includesBlobs: Object.keys(blobChunks).length > 0,
      includesLocalFiles: localFiles.length > 0,
    },
    collections,
    extraSections,
    blobChunks,
    localPreferences,
    _localFiles: localFiles,
  };
}

/**
 * Exports 100% of project data (all 28 school collections + top-level docs + settings + local preferences)
 * as a structured multi-sheet Excel workbook (.xlsx) with lossless overflow chunking.
 */
export async function exportComprehensiveProjectExcel(
  meta: ProjectMetaInput,
  options: {
    includeEmptySheets?: boolean;
    onProgress?: (processed: number, total: number, label: string) => void;
  } = {}
): Promise<{
  fileName: string;
  exportedSheetsCount: number;
  totalRows: number;
  collectionsCount: number;
}> {
  const snapshot = await collectComprehensiveProjectSnapshot(meta, {
    includeBinaryChunks: false,
    onProgress: options.onProgress,
  });

  const combinedData: Record<string, Record<string, any>[]> = {
    ...snapshot.collections,
    ...snapshot.extraSections,
  };

  const { workbook, exportedSheetsCount, totalRows } = buildExcelWorkbook(
    combinedData,
    {
      schoolId: snapshot._meta.schoolId,
      schoolName: meta.schoolName,
      directorate: meta.directorate,
      academicYear: meta.academicYear,
      exportedBy: snapshot._meta.exportedBy,
    },
    ALL_PROJECT_SECTIONS,
    { includeEmptySheets: options.includeEmptySheets }
  );

  const safeSchool = (meta.schoolName || 'Mekhbari').replace(/[\\/?*[\]:\s]+/g, '_').slice(0, 24);
  const dateStr = new Date().toISOString().split('T')[0];
  const fileName = `Mekhbari_Full_Project_${safeSchool}_${dateStr}.xlsx`;
  XLSX.writeFile(workbook, fileName);

  return {
    fileName,
    exportedSheetsCount,
    totalRows,
    collectionsCount: Object.values(combinedData).filter((rows) => rows.length > 0).length,
  };
}

/**
 * Exports 100% of project data losslessly as a single JSON archive, including Firestore chunks & local binary files.
 */
export async function exportComprehensiveProjectJson(
  meta: ProjectMetaInput,
  options: { onProgress?: (processed: number, total: number, label: string) => void } = {}
): Promise<{ fileName: string; totalRecords: number; approxKb: number }> {
  const snapshot = await collectComprehensiveProjectSnapshot(meta, {
    includeBinaryChunks: true,
    onProgress: options.onProgress,
  });

  const jsonText = JSON.stringify(snapshot, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json' });
  const dateStr = new Date().toISOString().split('T')[0];
  const fileName = `Mekhbari_Full_Backup_${dateStr}.json`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return {
    fileName,
    totalRecords: snapshot._meta.totalRecords,
    approxKb: Math.max(1, Math.round(blob.size / 1024)),
  };
}

function generateDocId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function isValidRegisteredSchoolPayload(data: Record<string, any>): boolean {
  return (
    typeof data.name === 'string' &&
    data.name.trim().length > 0 &&
    data.name.length <= 200 &&
    typeof data.wilaya === 'string' &&
    data.wilaya.trim().length > 0 &&
    data.wilaya.length <= 100 &&
    typeof data.directorate === 'string' &&
    data.directorate.trim().length > 0 &&
    data.directorate.length <= 200 &&
    ['active', 'inactive', 'pending'].includes(String(data.status || ''))
  );
}

/**
 * Restores a parsed comprehensive JSON or Excel payload (including legacy 3-sheet templates)
 * across all project collections, top-level docs, settings, localStorage preferences, and IndexedDB blobs.
 */
export async function restoreFromParsedPayload(
  payload: ParsedBackupPayload,
  schoolId: string,
  options: {
    strategy?: 'merge_by_id' | 'skip_existing' | 'append_new';
    existingDataByCollection?: Record<string, Record<string, any>[]>;
    onProgress?: (processed: number, total: number, label: string) => void;
  } = {}
): Promise<RestoreSummary> {
  const { uid, targetWriteScope } = await readAuthorizedScopes(schoolId);
  const strategy = options.strategy || 'merge_by_id';
  const existingMap = options.existingDataByCollection || {};
  const warnings: string[] = [];

  type BatchOp = { path: string; ref: ReturnType<typeof doc>; data: Record<string, any> };
  const batchOps: BatchOp[] = [];
  const touchedCollections = new Set<string>();
  let skippedExisting = 0;

  // 1. All School Subcollections (28 known + any custom collection)
  for (const [colId, rows] of Object.entries(payload.collections)) {
    if (!Array.isArray(rows) || rows.length === 0) continue;

    let existingIds = new Set((existingMap[colId] || []).map((r) => String(r.id)));
    if (strategy === 'skip_existing' && !existingMap[colId]) {
      try {
        const snap = await getDocs(getUserCollection(targetWriteScope, colId));
        existingIds = new Set(snap.docs.map((d) => d.id));
      } catch {
        // Proceed if collection doesn't exist yet
      }
    }

    for (const row of rows) {
      const { id, ...rawRest } = row;
      const rawId = id ? String(id).trim() : '';

      if (strategy === 'skip_existing' && rawId && existingIds.has(rawId)) {
        skippedExisting++;
        continue;
      }

      const finalId = strategy === 'append_new' || !rawId ? generateDocId() : rawId;
      const colRef = getUserCollection(targetWriteScope, colId);
      const docRef = doc(colRef, finalId);

      const cleanPayload = stripUndefined({
        ...rawRest,
        id: finalId,
        updatedAt: serverTimestamp(),
      });

      batchOps.push({
        path: `schools/${targetWriteScope}/${colId}/${finalId}`,
        ref: docRef,
        data: cleanPayload,
      });
      touchedCollections.add(colId);
    }
  }

  // 2. Top-level user collections (`user_admin_documents`, `support_tickets`, `purchase_requests`, `stored_blobs`)
  for (const topCol of ['user_admin_documents', 'support_tickets', 'purchase_requests'] as const) {
    const rows = payload.extraSections[topCol];
    if (!Array.isArray(rows) || rows.length === 0) continue;

    for (const row of rows) {
      const { id, ...rawRest } = row;
      const rawId = id ? String(id).trim() : '';
      const finalId = strategy === 'append_new' || !rawId ? generateDocId() : rawId;
      const cleanPayload = stripUndefined({
        ...rawRest,
        userId: uid,
        ...(topCol === 'user_admin_documents' ? { schoolId: targetWriteScope } : {}),
        updatedAt: serverTimestamp(),
      });

      batchOps.push({
        path: `${topCol}/${finalId}`,
        ref: doc(db, topCol, finalId),
        data: cleanPayload,
      });
      touchedCollections.add(topCol);
    }
  }

  // 3. Stored Blobs + Binary Chunks
  const blobRows = payload.extraSections.stored_blobs;
  if (Array.isArray(blobRows) && blobRows.length > 0) {
    for (const row of blobRows) {
      const { id, ...rawRest } = row;
      const blobId = id ? String(id).trim() : '';
      if (!blobId) continue;

      const cleanBlob = stripUndefined({
        ...rawRest,
        ownerId: uid,
        schoolId: targetWriteScope,
      });
      batchOps.push({
        path: `stored_blobs/${blobId}`,
        ref: doc(db, 'stored_blobs', blobId),
        data: cleanBlob,
      });

      const chunks = payload.blobChunks?.[blobId];
      if (Array.isArray(chunks)) {
        for (const chunk of chunks) {
          const { id: chunkId, ...chunkRest } = chunk;
          const finalChunkId = chunkId ? String(chunkId) : `c_${chunkRest.index ?? 0}`;
          batchOps.push({
            path: `stored_blobs/${blobId}/chunks/${finalChunkId}`,
            ref: doc(db, `stored_blobs/${blobId}/chunks`, finalChunkId),
            data: stripUndefined({
              ...chunkRest,
              ownerId: uid,
              schoolId: targetWriteScope,
            }),
          });
        }
      }
      touchedCollections.add('stored_blobs');
    }
  }

  // 4. Commit all batched writes in safe chunks of <= 400
  const CHUNK_SIZE = 400;
  let processed = 0;
  const totalOps = Math.max(batchOps.length, 1);

  for (let i = 0; i < batchOps.length; i += CHUNK_SIZE) {
    const chunk = batchOps.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const op of chunk) {
      batch.set(op.ref, op.data, { merge: true });
    }
    try {
      await batch.commit();
    } catch (err) {
      if (isPermissionError(err)) {
        handleFirestoreError(err, OperationType.WRITE, chunk[0]?.path || 'bulk_import');
      }
      throw err;
    }
    processed += chunk.length;
    options.onProgress?.(processed, totalOps, 'جاري حفظ البيانات السحابية...');
  }

  // 5. Restore Settings, User Profile & School Registry singletons individually with strict rule compliance
  let singletonWritten = 0;
  const settingsRows = payload.extraSections.settings_records;
  if (Array.isArray(settingsRows) && settingsRows.length > 0) {
    for (const row of settingsRows) {
      const { id, _targetCollection, _targetDocId, _recordType, ...rawRest } = row;
      const targetCol =
        _targetCollection ||
        (typeof id === 'string' && id.includes('__') ? id.split('__')[0] : 'settings');

      if (targetCol === 'settings') {
        const destId = _recordType === 'school_settings' ? targetWriteScope : uid;
        const clean = sanitizeSettingsForRestore(rawRest);
        if (Object.keys(clean).length > 0) {
          try {
            await setDoc(doc(db, 'settings', destId), clean, { merge: true });
            singletonWritten++;
            touchedCollections.add('settings_records');
          } catch (err) {
            warnings.push(`تعذر تحديث إعدادات ${destId}`);
            if (isPermissionError(err) && destId === uid) {
              handleFirestoreError(err, OperationType.WRITE, `settings/${destId}`);
            }
          }
        }
      } else if (targetCol === 'users') {
        const clean = sanitizeUserProfileForRestore(rawRest);
        if (Object.keys(clean).length > 0) {
          try {
            await setDoc(doc(db, 'users', uid), clean, { merge: true });
            singletonWritten++;
            touchedCollections.add('users');
          } catch (err) {
            if (isPermissionError(err)) {
              handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
            }
          }
        }
      } else if (targetCol === 'registered_schools') {
        const destSchoolId = _targetDocId || targetWriteScope;
        const clean = stripUndefined({ ...rawRest });
        delete clean.id;
        if (isValidRegisteredSchoolPayload(clean)) {
          try {
            await setDoc(doc(db, 'registered_schools', destSchoolId), clean, { merge: true });
            singletonWritten++;
            touchedCollections.add('registered_schools');
          } catch {
            warnings.push('تم تخطي تحديث سجل المؤسسة المركزي (صلاحيات القراءة فقط).');
          }
        }
      }
    }
  }

  // 6. Restore Whitelisted Local Preferences
  let localPrefsRestored = 0;
  const prefRows = payload.extraSections.local_preferences;
  if (typeof window !== 'undefined' && Array.isArray(prefRows)) {
    for (const row of prefRows) {
      const key = String(row.key || row.id || '').trim();
      const value = row.value;
      if (SAFE_LOCAL_STORAGE_KEY_SET.has(key) && value !== undefined && value !== null && String(value) !== '') {
        try {
          localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
          localPrefsRestored++;
        } catch {
          // Ignore storage quota errors
        }
      }
    }
  }

  // 7. Restore IndexedDB binary files if included in JSON snapshot
  let localFilesRestored = 0;
  if (Array.isArray(payload.localFiles) && payload.localFiles.length > 0) {
    for (const lf of payload.localFiles) {
      if (!lf?.id || !lf?.dataUrl || !lf.dataUrl.startsWith('data:')) continue;
      try {
        const res = await fetch(lf.dataUrl);
        const blob = await res.blob();
        await saveFileToIndexedDB(lf.id, blob, {
          name: lf.name || 'file',
          type: lf.type || blob.type || 'application/octet-stream',
          size: lf.size || blob.size,
        });
        localFilesRestored++;
      } catch {
        warnings.push(`تعذر استعادة الملف المحلي: ${lf.name || lf.id}`);
      }
    }
  }

  // 8. Clear local offline caches & invalidate React Query so all pages refresh live
  for (const colId of touchedCollections) {
    clearOfflineCachesForCollection(colId, targetWriteScope, uid);
    queryClient.invalidateQueries({ queryKey: [colId] });
  }
  queryClient.invalidateQueries();

  return {
    totalWritten: batchOps.length + singletonWritten,
    sectionsUpdated: touchedCollections.size + (localPrefsRestored > 0 ? 1 : 0) + (localFilesRestored > 0 ? 1 : 0),
    collectionsCount: Object.keys(payload.collections).length,
    localPrefsRestored,
    localFilesRestored,
    skippedExisting,
    warnings,
  };
}

export async function importComprehensiveProjectFile(
  file: File,
  schoolId: string,
  options: {
    strategy?: 'merge_by_id' | 'skip_existing' | 'append_new';
    onProgress?: (processed: number, total: number, label: string) => void;
  } = {}
): Promise<RestoreSummary> {
  const parsed = await parseBackupFile(file);
  const totalParsedSections =
    Object.keys(parsed.collections).length +
    Object.keys(parsed.extraSections).length +
    (parsed.localFiles?.length ? 1 : 0);

  if (totalParsedSections === 0) {
    throw new Error('لم يتم العثور على أقسام بيانات صالحة داخل الملف المرفوع.');
  }

  return restoreFromParsedPayload(parsed, schoolId, options);
}
