// Import the HTTP helpers and the session model builder.
import { apiGet, apiPostJson } from './httpClient';
import { buildTrainerSession } from '../utils/buildTrainerSessionModel';

// Base path of the 1-on-1 session endpoints of the coach portal.
const BASE = '/coach/sessions';

// Read a list answer: a plain list, or an object that holds the list in "results".
const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);

// Load the 1-on-1 sessions of the signed-in coach for a scope ("upcoming" or "past"), narrowed by the search text, the status and the first and last day (YYYY-MM-DD, both included); an empty filter is not sent.
export async function getCoachSessions({ scope, q, status, from, to, signal } = {}) {
  const raw = await apiGet(`${BASE}/`, { query: { scope, q: q || undefined, status: status || undefined, from: from || undefined, to: to || undefined }, signal });
  return toList(raw).map(buildTrainerSession);
}

// Set the status of a session to "completed", "no_show" or "cancelled" and return the session built from the answer.
// Cancelling refunds the member to the card.
export async function setCoachSessionStatus(id, status) {
  return buildTrainerSession(await apiPostJson(`${BASE}/${encodeURIComponent(id)}/status/`, { status }));
}

// Delay or move a session, or change its length, focus or notes, and tell the member; the answer is the changed session.
export async function changeCoachSession({ id, body }) {
  return buildTrainerSession(await apiPostJson(`${BASE}/${encodeURIComponent(id)}/change/`, body));
}
