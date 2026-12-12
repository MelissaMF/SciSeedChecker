/** IndexedDB cache stub (Hito 3+). Key = hash(base + query). */

const DB_NAME = 'seedcheck-cache';
const STORE = 'responses';

export async function cacheGet(_key: string): Promise<unknown | null> {
  void _key;
  // Stub: no-op until adapters land
  return null;
}

export async function cacheSet(_key: string, _value: unknown): Promise<void> {
  void _key;
  void _value;
}

export async function cacheClear(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  return new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export function cacheKey(base: string, query: string): string {
  return `${base}::${query}`;
}

export { STORE };
