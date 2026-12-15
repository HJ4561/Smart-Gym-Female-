// Import the API configuration and the session store that holds the tokens.
import { apiConfig } from '../config/apiConfig';
import { isAr, lang } from '../i18n/lang';
import { t } from '../i18n/translate';
import { clearSession, getAccessToken, getRefreshToken, getSession, setSignInNotice, updateSession } from '../utils/authSession';

// Generic message used when the backend does not send a readable one.
const GENERIC_MESSAGE = t('The request could not be completed.');
// Message shown when the refresh token is no longer accepted.
const SESSION_EXPIRED_MESSAGE = t('Your session has expired. Please sign in again.');
// Paths that never carry a token and never start a refresh, besides everything below /public/.
// The sign-in completion calls and the password reset calls run before a session exists.
const PUBLIC_PATHS = [
  '/auth/login/',
  '/auth/refresh/',
  '/auth/2fa/verify/',
  '/auth/2fa/resend/',
  '/auth/2fa/setup/method/',
  '/auth/2fa/setup/confirm/',
  '/auth/password/forgot/',
  '/auth/password/reset/',
  '/health/',
  '/info/',
];

// Tell whether a 401 answer says that the account belongs to the other gym; such a token is never renewable on this website.
const isOtherGymMessage = (body) => typeof body?.detail === 'string' && /other gym|النادي الآخر/i.test(body.detail);

// Member and public answers carry staff-entered Arabic next to the English (title / title_ar …): in Arabic the
// Arabic one is shown. Staff portals are left alone, because their forms edit both languages.
const STAFF_PATHS = /^\/(admin|coach|nutritionist|desk|staff)\//;
function preferArabic(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    value.forEach((item) => preferArabic(item, seen));
    return value;
  }
  for (const key of Object.keys(value)) {
    const ar = value[`${key}_ar`];
    if (!key.endsWith('_ar') && ((typeof ar === 'string' && ar.trim()) || (Array.isArray(ar) && ar.length))) {
      value[key] = ar;
    } else if (value[key] && typeof value[key] === 'object') {
      preferArabic(value[key], seen);
    }
  }
  return value;
}

// Error thrown for every failed request so callers can handle all failures in one way.
export class ApiError extends Error {
  // Build the error from the HTTP status and the parsed response body.
  constructor({ status, detail = '', fieldErrors = {}, code = '', body = null }) {
    // Use the backend message when there is one, otherwise a generic text.
    super(detail || GENERIC_MESSAGE);
    this.name = 'ApiError';
    // HTTP status code; 0 means the server could not be reached at all.
    this.status = status;
    // Human readable message sent by the backend in the "detail" key.
    this.detail = detail;
    // Validation messages keyed by field name, for example { photo: ["No file was submitted."] }.
    this.fieldErrors = fieldErrors;
    // Machine readable error code sent by the backend, for example "password_change_required"; empty when absent.
    this.code = code;
    // The parsed response body, or null when the response had none.
    this.body = body;
  }
}

// Every backend path must end with a slash, so add one when it is missing.
function withTrailingSlash(path) {
  return path.endsWith('/') ? path : `${path}/`;
}

// Build the full request address from a path and optional query parameters.
function buildUrl(path, query) {
  // Join the base URL and the normalised path.
  const url = `${apiConfig.baseUrl}${withTrailingSlash(path)}`;
  // Keep only the query values that are actually set.
  const entries = Object.entries(query ?? {}).filter(
    ([, value]) => value !== undefined && value !== null && value !== '',
  );
  // Append the query string only when there is something to send.
  return entries.length ? `${url}?${new URLSearchParams(entries)}` : url;
}

// Tell whether a path is public: public calls never carry a token and never trigger a refresh.
function isPublicPath(path) {
  // Compare the normalised path, without a query string, so "/auth/login" and "/auth/login/" behave the same.
  const normalised = withTrailingSlash(path.split('?')[0]);
  return normalised.startsWith('/public/') || PUBLIC_PATHS.includes(normalised);
}

// Read the response body as JSON and return null when it is empty or not valid JSON.
async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

// Convert a failed response into an ApiError that separates the message from the field errors.
function toApiError(status, body) {
  // Errors with a "detail" key carry a single message and may carry a machine readable code.
  if (body && typeof body.detail === 'string') {
    return new ApiError({ status, detail: body.detail, code: typeof body.code === 'string' ? body.code : '', body });
  }
  // A 400 response without "detail" is a validation error: one array of messages per field.
  if (status === 400 && body && typeof body === 'object' && !Array.isArray(body)) {
    return new ApiError({ status, fieldErrors: body, body });
  }
  // Any other shape, including a non-JSON error page, falls back to the generic message.
  return new ApiError({ status, body });
}

// Describe the request that is sent to the network, with an optional bearer token.
function buildFetchOptions({ method, json, formData, signal }, token) {
  // Multipart bodies must not get a manual Content-Type header, the browser adds the boundary.
  // Accept-Language: the backend answers errors, notifications and messages in the reader's language.
  const options = { method, signal, headers: { Accept: 'application/json', 'Accept-Language': lang } };
  if (json !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(json);
  }
  if (formData) {
    options.body = formData;
  }
  if (token) {
    options.headers.Authorization = `Bearer ${token}`;
  }
  return options;
}

// Run fetch and turn a network failure into an ApiError; a cancelled request is passed through untouched.
async function safeFetch(url, options) {
  try {
    return await fetch(url, options);
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    // Any other failure means the network or the server was unreachable.
    throw new ApiError({ status: 0, detail: 'The server could not be reached.' });
  }
}

// Promise of the refresh that is running right now; every request that needs a refresh waits for the same one.
let refreshPromise = null;

// Ask the backend for a new token pair, store it and return the new access token.
async function performRefresh() {
  const refresh = getRefreshToken();
  // Without a refresh token nothing can be renewed.
  if (!refresh) throw new ApiError({ status: 401, detail: SESSION_EXPIRED_MESSAGE });

  // Plain fetch (not the shared request function) avoids recursion, and no caller signal is used because several callers share this call.
  const response = await safeFetch(buildUrl('/auth/refresh/'), buildFetchOptions({ method: 'POST', json: { refresh } }));
  const body = await readJson(response);

  if (!response.ok) {
    // A rejected refresh token is dead: the session cannot be recovered.
    if (response.status === 400 || response.status === 401) {
      clearSession();
      throw new ApiError({ status: 401, detail: SESSION_EXPIRED_MESSAGE });
    }
    // Server errors must not sign anyone out; the caller can retry later.
    throw toApiError(response.status, body);
  }

  // A valid answer carries both tokens; anything else is treated as a server problem and the session is kept.
  if (!body || typeof body.access !== 'string' || typeof body.refresh !== 'string') {
    throw new ApiError({ status: 502, body });
  }

  // Store the rotated pair before the original request is repeated.
  updateSession({ access: body.access, refresh: body.refresh });
  return body.access;
}

// Start a refresh, or join the one that is already running (single flight).
function refreshTokens() {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

// Send a request, repeat it once after a silent token refresh, and return the parsed JSON body or throw an ApiError.
async function request(path, { method = 'GET', query, json, formData, signal, skipRefresh = false, raw = false } = {}) {
  const url = buildUrl(path, query);
  const isPublic = isPublicPath(path);
  const parts = { method, json, formData, signal };

  // Public paths never carry a token.
  let token = isPublic ? null : getAccessToken();
  let response = await safeFetch(url, buildFetchOptions(parts, token));

  // A token of the other gym cannot be refreshed here: the session ends and the sign-in page explains why.
  if (response.status === 401 && !isPublic) {
    const body = await readJson(response.clone());
    if (isOtherGymMessage(body)) {
      clearSession();
      setSignInNotice(body.detail);
      throw toApiError(response.status, body);
    }
  }

  // Handle an expired access token: refresh once and repeat the request once.
  if (response.status === 401 && !isPublic && !skipRefresh) {
    const stored = getSession();
    // Without a stored session there is nothing to refresh.
    if (stored) {
      if (stored.access !== token) {
        // Another request or tab has already refreshed, so repeat with the stored token and skip the refresh.
        token = stored.access;
      } else {
        token = await refreshTokens();
      }
      response = await safeFetch(url, buildFetchOptions(parts, token));
    }
  }

  // Return the raw response for downloads; an error is still converted below.
  if (response.ok) {
    if (raw) return response;
    const body = await readJson(response);
    return isAr && method === 'GET' && !STAFF_PATHS.test(path) ? preferArabic(body) : body;
  }

  // Parse the body once and convert the failure into an ApiError.
  const body = await readJson(response);
  const error = toApiError(response.status, body);

  // A password change is required before any other call works; flag the session so the guards redirect.
  if (response.status === 403 && error.code === 'password_change_required') {
    updateSession({ user: { must_change_password: true } });
  }
  throw error;
}

// Read the file name from a Content-Disposition header, or return null when it is missing.
function readFilename(response) {
  const header = response.headers.get('Content-Disposition');
  if (!header) return null;
  // Prefer the encoded form, then the plain quoted or unquoted form.
  const encoded = /filename\*=(?:UTF-8'')?([^;]+)/i.exec(header);
  if (encoded) {
    try {
      return decodeURIComponent(encoded[1].trim().replace(/^"|"$/g, ''));
    } catch {
      return encoded[1].trim();
    }
  }
  const plain = /filename="?([^";]+)"?/i.exec(header);
  return plain ? plain[1].trim() : null;
}

// GET request with optional query parameters.
export const apiGet = (path, options) => request(path, { ...options, method: 'GET' });
// POST request with a JSON body; an undefined body sends no body at all, as action endpoints expect.
export const apiPostJson = (path, json, options) => request(path, { ...options, method: 'POST', json });
// POST request with a multipart/form-data body.
export const apiPostForm = (path, formData, options) => request(path, { ...options, method: 'POST', formData });
// PATCH request with a JSON body.
export const apiPatchJson = (path, json, options) => request(path, { ...options, method: 'PATCH', json });
// PATCH request with a multipart/form-data body, used for avatar and image uploads.
export const apiPatchForm = (path, formData, options) => request(path, { ...options, method: 'PATCH', formData });
// PUT request with a JSON body.
export const apiPutJson = (path, json, options) => request(path, { ...options, method: 'PUT', json });
// DELETE request; the result is null when the response has no body.
export const apiDelete = (path, options) => request(path, { ...options, method: 'DELETE' });

// Download a file and return the blob together with the file name taken from the response headers.
export async function apiDownload(path, { query, signal } = {}) {
  const response = await request(path, { method: 'GET', query, signal, raw: true });
  return { blob: await response.blob(), filename: readFilename(response) };
}
