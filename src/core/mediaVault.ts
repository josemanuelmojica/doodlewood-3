import type { MediaBlobKind, MediaBlobRecord } from '../types';

/**
 * Lazy-initialized IndexedDB binary vault for voiceover narrations, photo cutouts, and story movies.
 * NEVER opens or writes on initial home page load; opens strictly on explicit user save/play actions.
 */

const DB_NAME = 'doodlewood_media_vault_v1';
const STORE_NAME = 'media_blobs';

const memoryFallback = new Map<string, MediaBlobRecord>();
let dbPromise: Promise<IDBDatabase | null> | null = null;

function openVaultDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise(resolve => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('kind', 'kind', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export async function saveMediaRecord(record: MediaBlobRecord): Promise<void> {
  memoryFallback.set(record.id, record);
  const db = await openVaultDb();
  if (!db) return;

  await new Promise<void>(resolve => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getMediaRecord(id: string): Promise<MediaBlobRecord | null> {
  const cached = memoryFallback.get(id);
  if (cached) return cached;

  const db = await openVaultDb();
  if (!db) return null;

  return new Promise(resolve => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => {
        const rec = (req.result as MediaBlobRecord | undefined) ?? null;
        if (rec) memoryFallback.set(rec.id, rec);
        resolve(rec);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function listMediaRecords(kind?: MediaBlobKind): Promise<MediaBlobRecord[]> {
  const db = await openVaultDb();
  if (!db) {
    const items = Array.from(memoryFallback.values());
    return kind ? items.filter(i => i.kind === kind) : items;
  }

  return new Promise(resolve => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = kind ? store.index('kind').getAll(kind) : store.getAll();
      req.onsuccess = () => {
        const list = (req.result as MediaBlobRecord[]) || [];
        for (const item of list) memoryFallback.set(item.id, item);
        resolve(list.sort((a, b) => b.createdAt - a.createdAt));
      };
      req.onerror = () => resolve(Array.from(memoryFallback.values()));
    } catch {
      resolve(Array.from(memoryFallback.values()));
    }
  });
}

export async function deleteMediaRecord(id: string): Promise<void> {
  memoryFallback.delete(id);
  const db = await openVaultDb();
  if (!db) return;

  await new Promise<void>(resolve => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Failed to read media blob'));
    reader.readAsDataURL(blob);
  });
}
