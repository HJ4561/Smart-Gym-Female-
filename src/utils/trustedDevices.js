// Key under which the trusted browser tokens are kept in the browser storage.
const STORAGE_KEY = 'smartgym.auth.trusted-devices';

// Turn an email into the key of the store: trimmed and in lower case; anything that is not text gives an empty key.
const toKey = (email) => (typeof email === 'string' ? email.trim().toLowerCase() : '');

// Read the stored map of email to device token; a missing, corrupted or inaccessible store counts as empty.
function readStore() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    // Keep only entries whose token is a non-empty text.
    return Object.fromEntries(Object.entries(parsed).filter(([, token]) => typeof token === 'string' && token.length > 0));
  } catch {
    return {};
  }
}

// Write the map to the browser storage; an empty map removes the entry. A blocked storage only means that nothing is remembered.
function writeStore(store) {
  if (typeof window === 'undefined') return;
  try {
    if (Object.keys(store).length === 0) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Storage may be full or blocked; the browser is then simply not remembered.
  }
}

// Return the trusted browser token of an email, or an empty text when this browser holds none.
export function getTrustedDeviceToken(email) {
  const key = toKey(email);
  if (!key) return '';
  const store = readStore();
  return Object.hasOwn(store, key) ? store[key] : '';
}

// Remember the token that the backend returned for an email; an empty email or token is ignored.
export function saveTrustedDeviceToken(email, token) {
  const key = toKey(email);
  if (!key || typeof token !== 'string' || token.length === 0) return;
  writeStore({ ...readStore(), [key]: token });
}

// Forget the token of one email, for example after the backend stopped accepting it or after a password change.
export function removeTrustedDeviceToken(email) {
  const key = toKey(email);
  if (!key) return;
  const store = readStore();
  if (!Object.hasOwn(store, key)) return;
  // The store is a fresh copy, so the entry can be removed before the rest is written back.
  delete store[key];
  writeStore(store);
}

// Forget the tokens of every email, for example after a password reset or after all trusted browsers were forgotten.
export function clearTrustedDeviceTokens() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clean up when storage is not accessible.
  }
}
