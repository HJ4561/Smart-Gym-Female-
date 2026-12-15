// Import the HTTP helpers and the session model builder.
import { apiGet, apiPostJson } from './httpClient';
import { buildTrainerSession } from '../utils/buildTrainerSessionModel';

// Base path of the 1:1 session endpoints of the admin console.
const BASE = '/admin/trainer-sessions';

// Read a list answer: a plain list, or an object that holds the list in "results".
const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);

// Load the booked 1:1 sessions of a scope ("upcoming" or "past"), optionally of one trainer, one status, a search text and a first and last day (YYYY-MM-DD, both included); an empty filter is not sent.
export async function getAdminTrainerSessions({ scope, trainer, status, q, from, to, signal } = {}) {
  const query = { scope, trainer: trainer || undefined, status: status || undefined, q: q || undefined, from: from || undefined, to: to || undefined };
  const raw = await apiGet(`${BASE}/`, { query, signal });
  return toList(raw).map(buildTrainerSession);
}

// Set the status of a session to "completed", "no_show" or "cancelled" and return the session built from the answer.
export async function setAdminTrainerSessionStatus({ id, status }) {
  return buildTrainerSession(await apiPostJson(`${BASE}/${encodeURIComponent(id)}/status/`, { status }));
}

// Delay or move a session, or change its length, focus or notes, and tell the member; the answer is the changed session.
export async function changeAdminTrainerSession({ id, body }) {
  return buildTrainerSession(await apiPostJson(`${BASE}/${encodeURIComponent(id)}/change/`, body));
}
