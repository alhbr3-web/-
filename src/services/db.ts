import {DEFAULT_REMINDERS, DEFAULT_SETTINGS} from '../constants/brand';
import {QuranDataset, TafsirDataset, UserDataState} from '../types/app';

const DB_NAME = 'alimni_alquran_db';
const DB_VERSION = 1;

const STORES = {
  KV: 'kv_store',
  QURAN: 'quran_store',
  AUDIO: 'audio_store',
} as const;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORES.KV)) {
        db.createObjectStore(STORES.KV);
      }
      if (!db.objectStoreNames.contains(STORES.QURAN)) {
        db.createObjectStore(STORES.QURAN);
      }
      if (!db.objectStoreNames.contains(STORES.AUDIO)) {
        db.createObjectStore(STORES.AUDIO);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function idbGet<T>(store: string, key: string): Promise<T | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut<T>(store: string, key: string, val: T): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).put(val, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(store: string, key: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbGetAllKeys(store: string): Promise<string[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).getAllKeys();
    req.onsuccess = () => resolve((req.result as string[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

async function idbClear(store: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function createDefaultUserData(): UserDataState {
  return {
    settings: {...DEFAULT_SETTINGS},
    lastRead: null,
    bookmarks: [],
    favoriteAyahs: [],
    favoriteSurahs: [],
    favoriteAdhkar: [],
    favoriteDuas: [],
    favoriteRecitations: [],
    listeningHistory: [],
    tasbihCurrentPhraseId: 'subhanallah',
    tasbihCurrentCount: 0,
    tasbihTarget: 33,
    tasbihCustomPhrases: [],
    tasbihLog: {},
    activeKhatma: null,
    khatmaHistory: [],
    reminders: DEFAULT_REMINDERS.map((r) => ({...r})),
    dailyDhikrProgress: {},
    prayerAlerts: {},
  };
}

export async function loadUserData(): Promise<UserDataState> {
  try {
    const saved = await idbGet<Partial<UserDataState>>(STORES.KV, 'user_data');
    if (saved) {
      const def = createDefaultUserData();
      return {
        ...def,
        ...saved,
        settings: {...def.settings, ...(saved.settings ?? {})},
      };
    }
  } catch {
    // Fallback to localStorage if IndexedDB blocked
  }
  try {
    const raw = localStorage.getItem('alimni_alquran_user_data');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserDataState>;
      const def = createDefaultUserData();
      return {
        ...def,
        ...parsed,
        settings: {...def.settings, ...(parsed.settings ?? {})},
      };
    }
  } catch {
    // ignore
  }
  return createDefaultUserData();
}

export async function saveUserData(data: UserDataState): Promise<void> {
  try {
    await idbPut(STORES.KV, 'user_data', data);
  } catch {
    // fallback
  }
  try {
    localStorage.setItem('alimni_alquran_user_data', JSON.stringify(data));
  } catch {
    // ignore quota error
  }
}

// Quran & Tafsir offline IndexedDB caching
export async function getCachedQuran(): Promise<QuranDataset | null> {
  try {
    return (await idbGet<QuranDataset>(STORES.QURAN, 'quran_uthmani')) ?? null;
  } catch {
    return null;
  }
}

export async function cacheQuran(data: QuranDataset): Promise<void> {
  await idbPut(STORES.QURAN, 'quran_uthmani', data);
}

export async function getCachedTafsir(key: 'muyassar' | 'jalalayn'): Promise<TafsirDataset | null> {
  try {
    return (await idbGet<TafsirDataset>(STORES.QURAN, `tafsir_${key}`)) ?? null;
  } catch {
    return null;
  }
}

export async function cacheTafsir(key: 'muyassar' | 'jalalayn', data: TafsirDataset): Promise<void> {
  await idbPut(STORES.QURAN, `tafsir_${key}`, data);
}

export async function removeCachedTafsir(key: 'muyassar' | 'jalalayn'): Promise<void> {
  await idbDelete(STORES.QURAN, `tafsir_${key}`);
}

export async function getQuranCacheStatus(): Promise<{
  quranCached: boolean;
  muyassarCached: boolean;
  jalalaynCached: boolean;
}> {
  try {
    const keys = await idbGetAllKeys(STORES.QURAN);
    return {
      quranCached: keys.includes('quran_uthmani'),
      muyassarCached: keys.includes('tafsir_muyassar'),
      jalalaynCached: keys.includes('tafsir_jalalayn'),
    };
  } catch {
    return {quranCached: false, muyassarCached: false, jalalaynCached: false};
  }
}

// Offline Audio Storage (real MP3 blobs stored in IndexedDB)
export async function saveAudioBlob(
  audioKey: string,
  blob: Blob,
  meta: {reciterId: string; surah: number; surahName: string; sizeBytes: number}
): Promise<void> {
  await idbPut(STORES.AUDIO, audioKey, {blob, meta, savedAt: Date.now()});
}

export async function getAudioBlob(
  audioKey: string
): Promise<{blob: Blob; meta: {reciterId: string; surah: number; surahName: string; sizeBytes: number}; savedAt: number} | null> {
  try {
    return (await idbGet(STORES.AUDIO, audioKey)) ?? null;
  } catch {
    return null;
  }
}

export async function deleteAudioBlob(audioKey: string): Promise<void> {
  await idbDelete(STORES.AUDIO, audioKey);
}

export async function listSavedAudioKeys(): Promise<string[]> {
  try {
    return await idbGetAllKeys(STORES.AUDIO);
  } catch {
    return [];
  }
}

export async function clearAllAudio(): Promise<void> {
  await idbClear(STORES.AUDIO);
}

export async function getStorageEstimate(): Promise<{usageBytes: number; quotaBytes: number; audioCount: number}> {
  let usageBytes = 0;
  let quotaBytes = 0;
  if (navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      usageBytes = est.usage ?? 0;
      quotaBytes = est.quota ?? 0;
    } catch {
      // ignore
    }
  }
  const audioKeys = await listSavedAudioKeys();
  return {usageBytes, quotaBytes, audioCount: audioKeys.length};
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 ك.ب';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} ك.ب`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} م.ب`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} ج.ب`;
}
