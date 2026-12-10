import type { SandboxState } from "./types";

const DB_NAME = "meridian-motors-sandbox";
const DB_VERSION = 1;
const STORE = "state";
const RECORD_KEY = "current";
const FALLBACK_KEY = "meridian-motors-sandbox-state";

function hasIndexedDb() {
  return typeof window !== "undefined" && "indexedDB" in window;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE)) {
        database.createObjectStore(STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("IndexedDB could not be opened."));
  });
}

function readFallback(): SandboxState | null {
  try {
    const raw = window.localStorage.getItem(FALLBACK_KEY);
    return raw ? (JSON.parse(raw) as SandboxState) : null;
  } catch {
    return null;
  }
}

function writeFallback(state: SandboxState) {
  window.localStorage.setItem(FALLBACK_KEY, JSON.stringify(state));
}

/**
 * Reads the device-local showroom. Returns null on a first visit so the caller
 * can fall back to the bundled seed data.
 */
export async function readSandboxState(): Promise<SandboxState | null> {
  if (typeof window === "undefined") return null;
  if (!hasIndexedDb()) return readFallback();

  try {
    const database = await openDatabase();
    try {
      return await new Promise<SandboxState | null>((resolve, reject) => {
        const transaction = database.transaction(STORE, "readonly");
        const request = transaction.objectStore(STORE).get(RECORD_KEY);
        request.onsuccess = () =>
          resolve((request.result as SandboxState | undefined) ?? null);
        request.onerror = () => reject(request.error);
      });
    } finally {
      database.close();
    }
  } catch {
    return readFallback();
  }
}

/**
 * Persists the whole showroom in one IndexedDB record. The state object is
 * small (text plus downscaled image data URLs), and a single record keeps
 * writes atomic.
 */
export async function writeSandboxState(state: SandboxState): Promise<void> {
  if (typeof window === "undefined") return;
  if (!hasIndexedDb()) {
    writeFallback(state);
    return;
  }

  try {
    const database = await openDatabase();
    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = database.transaction(STORE, "readwrite");
        transaction.objectStore(STORE).put(state, RECORD_KEY);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () =>
          reject(transaction.error ?? new Error("Could not save the showroom."));
        transaction.onabort = () =>
          reject(transaction.error ?? new Error("Could not save the showroom."));
      });
    } finally {
      database.close();
    }
  } catch (error) {
    // IndexedDB can be unavailable in private windows. Try the smaller
    // localStorage fallback, then surface the original failure.
    try {
      writeFallback(state);
    } catch {
      throw error;
    }
  }
}

export async function clearSandboxState(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(FALLBACK_KEY);
  } catch {
    // Ignore — IndexedDB is the primary store.
  }
  if (!hasIndexedDb()) return;

  try {
    const database = await openDatabase();
    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = database.transaction(STORE, "readwrite");
        transaction.objectStore(STORE).delete(RECORD_KEY);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });
    } finally {
      database.close();
    }
  } catch {
    // Nothing else to clear.
  }
}
