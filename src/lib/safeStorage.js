// Safe storage wrapper with in-memory fallback for private mode / in-app browsers.

const memoryLocal = new Map();
const memorySession = new Map();

export function safeGetItem(kind, key, storageObj) {
  const target = storageObj || (kind === 'session' ? window.sessionStorage : window.localStorage);
  const mem = kind === 'session' ? memorySession : memoryLocal;
  try {
    const val = target.getItem(key);
    return val !== null ? val : mem.get(key) ?? null;
  } catch {
    return mem.get(key) ?? null;
  }
}

export function safeSetItem(kind, key, value, storageObj) {
  const target = storageObj || (kind === 'session' ? window.sessionStorage : window.localStorage);
  const mem = kind === 'session' ? memorySession : memoryLocal;
  mem.set(key, value);
  try {
    target.setItem(key, value);
  } catch {
    // Fallback to in-memory map when storage is blocked
  }
}

export function safeRemoveItem(kind, key, storageObj) {
  const target = storageObj || (kind === 'session' ? window.sessionStorage : window.localStorage);
  const mem = kind === 'session' ? memorySession : memoryLocal;
  mem.delete(key);
  try {
    target.removeItem(key);
  } catch {
    // Ignore
  }
}
