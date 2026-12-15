// Key under which the signed-in session is kept in the browser storage.
const STORAGE_KEY = 'smartgym.auth.session';
// Storage key of a sample session that is no longer used; its value is removed so it is never mistaken for a real session.
const LEGACY_STORAGE_KEY = 'smartgym.member.session';

// Functions that must be called whenever the session changes, so every subscribed component re-renders.
const listeners = new Set();

// Tell whether a value is a non-empty string.
const isFilledString = (value) => typeof value === 'string' && value.length > 0;

// Check that a stored value has the shape of a real session: both tokens and a user with an id and a role.
function isValidSession(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    isFilledString(value.access) &&
    isFilledString(value.refresh) &&
    value.user !== null &&
    typeof value.user === 'object' &&
    value.user.id !== undefined &&
    value.user.id !== null &&
    typeof value.user.role === 'string'
  );
}

// Read the stored session from the browser; any storage or parsing problem is treated as "not signed in".
function readStoredSession() {
  // Server-side rendering and locked-down browsers have no usable storage.
  if (typeof window === 'undefined') return null;
  try {
    // Load the serialised session and convert it back into an object.
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Anything that does not look like a real session counts as signed out.
    return isValidSession(parsed) ? parsed : null;
  } catch {
    // Corrupted or inaccessible storage simply means that nobody is signed in.
    return null;
  }
}

// Remove the value of the unused sample session from the browser storage.
function removeLegacySession() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Nothing to clean up when storage is not accessible.
  }
}

// Write the session to the browser storage; the session then lives in memory only when storage is blocked.
function persistSession(session) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Storage may be full or blocked; the session then lives only until the page is closed.
  }
}

// Clean up the unused sample value once when the module is first loaded.
removeLegacySession();

// In-memory copy of the session; React compares snapshots by reference, so the same object is returned until the session changes.
let currentSession = readStoredSession();

// Tell every subscriber that the session changed.
function notifyListeners() {
  listeners.forEach((listener) => listener());
}

// Return the current session, or null when nobody is signed in.
export function getSession() {
  return currentSession;
}

// Return the current access token, or null when nobody is signed in.
export function getAccessToken() {
  return currentSession?.access ?? null;
}

// Return the current refresh token, or null when nobody is signed in.
export function getRefreshToken() {
  return currentSession?.refresh ?? null;
}

// Replace the whole session after a successful sign-in, keep it in the browser and notify the subscribers.
export function saveSession(session) {
  currentSession = session;
  persistSession(session);
  notifyListeners();
}

// Change part of the session: top-level fields of the patch replace the old ones, while user and member are merged with the existing values.
export function updateSession(patch) {
  // Nothing can be updated while nobody is signed in.
  if (!currentSession) return;
  // Build a new object so React sees a new snapshot.
  const next = { ...currentSession, ...patch };
  if (patch.user) next.user = { ...currentSession.user, ...patch.user };
  if (patch.member) next.member = { ...currentSession.member, ...patch.member };
  currentSession = next;
  persistSession(next);
  notifyListeners();
}

// Remove the session when the user signs out or the tokens are no longer valid.
export function clearSession() {
  currentSession = null;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing else to clean up when storage is not accessible.
  }
  notifyListeners();
}

// Keep every open tab in step: signing out or refreshing the tokens in one tab updates all the others, even when no component of this tab is subscribed.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    // Ignore changes of unrelated storage keys.
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    currentSession = readStoredSession();
    notifyListeners();
  });
}

// Subscribe to session changes; the returned function removes the subscription.
export function subscribeToSession(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Message that explains why the person was signed out; the sign-in page shows it once.
let signInNotice = '';

// Remember a message for the sign-in page, for example that the account belongs to the other gym.
export function setSignInNotice(message) {
  signInNotice = typeof message === 'string' ? message : '';
}

// Return the remembered message and forget it, so it is shown only once.
export function takeSignInNotice() {
  const message = signInNotice;
  signInNotice = '';
  return message;
}
