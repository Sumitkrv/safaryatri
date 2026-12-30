// Safe browser storage wrapper with explicit allowlist of non-sensitive keys.
// Preserves legacy wishlist keys so returning visitors keep saved items.
// Refuses to store sensitive customer PII or auth tokens in Web Storage.

export const STORAGE_KEYS = Object.freeze({
  DESTINATION_WISHLIST: 'safaryatri_wishlist',
  PACKAGE_WISHLIST: 'safaryatri_package_wishlist',
  TRIP_SELECTION: 'safarhamara_trip_selection_v1',
  ITINERARY_DRAFT: 'safarhamara_itinerary_draft_v1',
});

const ALLOWED_KEYS = new Set(Object.values(STORAGE_KEYS));

function resolveStorage(kind) {
  try {
    if (typeof window === 'undefined') return null;
    const store = kind === 'session' ? window.sessionStorage : window.localStorage;
    return store || null;
  } catch {
    return null;
  }
}

export function readStorage(key, fallback, { kind = 'local', validate } = {}) {
  if (!ALLOWED_KEYS.has(key)) return fallback;
  const store = resolveStorage(kind);
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    if (typeof validate === 'function' && !validate(parsed)) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value, { kind = 'local' } = {}) {
  if (!ALLOWED_KEYS.has(key)) {
    throw new Error(`Storage key "${key}" is not in the non-sensitive allowlist.`);
  }
  const store = resolveStorage(kind);
  if (!store) return false;
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key, { kind = 'local' } = {}) {
  if (!ALLOWED_KEYS.has(key)) return false;
  const store = resolveStorage(kind);
  if (!store) return false;
  try {
    store.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export const isArrayOfStringsOrNumbers = (value) =>
  Array.isArray(value) && value.every((item) => typeof item === 'string' || typeof item === 'number');

export const isArrayOfStrings = (value) =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');
