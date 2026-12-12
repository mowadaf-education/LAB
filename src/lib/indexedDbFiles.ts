// Pure browser IndexedDB helper for offline cached documents & PDFs

export const IDB_NAME = 'LabOfflineFilesDB';
export const IDB_STORE = 'files_store';
export const IDB_VERSION = 1;

function openFilesDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB is not supported in this environment'));
    }

    const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveFileToIndexedDB(
  id: string,
  file: Blob | File,
  metadata: { name: string; type: string; size: number }
): Promise<void> {
  const db = await openFilesDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);

    const record = {
      id,
      blob: file,
      name: metadata.name,
      type: metadata.type,
      size: metadata.size,
      updatedAt: Date.now(),
    };

    const req = store.put(record);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function getFileFromIndexedDB(
  id: string
): Promise<{ blob: Blob; name: string; type: string } | null> {
  try {
    const db = await openFilesDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(id);

      req.onsuccess = () => {
        if (req.result) {
          resolve({
            blob: req.result.blob,
            name: req.result.name,
            type: req.result.type,
          });
        } else {
          resolve(null);
        }
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('[FileStorage] Error reading from IndexedDB:', err);
    return null;
  }
}

export async function findMatchingFileInIndexedDB(
  id: string,
  name?: string
): Promise<{ blob: Blob; name: string; type: string } | null> {
  try {
    const db = await openFilesDB();
    return new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.openCursor();
      let found: { blob: Blob; name: string; type: string } | null = null;

      req.onsuccess = (e) => {
        const cursor = (e.target as IDBRequest<IDBCursorWithValue>).result;
        if (cursor) {
          const val = cursor.value;
          if (
            (val.id && (val.id.includes(id) || id.includes(val.id))) ||
            (name &&
              val.name &&
              (val.name === name || val.name.includes(name) || name.includes(val.name)))
          ) {
            found = {
              blob: val.blob,
              name: val.name,
              type: val.type,
            };
            resolve(found);
            return;
          }
          cursor.continue();
        } else {
          resolve(found);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch (err) {
    console.warn('[FileStorage] Error scanning IndexedDB:', err);
    return null;
  }
}

export async function deleteFileFromIndexedDB(id: string): Promise<void> {
  try {
    const db = await openFilesDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('[FileStorage] Error deleting from IndexedDB:', err);
  }
}
