// Import the HTTP helper and the error type.
import { ApiError, apiGet, apiPostJson } from './httpClient';
// Import the model builders.
import { buildSession, buildSessions, buildSlots, buildTrainer, buildTrainers } from '../utils/buildTrainerModel';

// Load the coaches of the booking directory, narrowed by the search text, the flags that must hold (verified, taking clients, taking 1-on-1 sessions), a specialty and a sort order ("rating", "price" or "experience").
// An empty filter is not sent, so a call without filters returns every coach.
export async function getTrainers({ q, verified, accepting, open, specialty, sort, signal } = {}) {
  const query = {
    q: q || undefined,
    verified: verified ? 'true' : undefined,
    accepting: accepting ? 'true' : undefined,
    open: open ? 'true' : undefined,
    specialty: specialty || undefined,
    sort: sort || undefined,
  };
  return buildTrainers(await apiGet('/catalog/trainers/', { query, signal }));
}

// Load one coach by the numeric identifier of the backend.
// An identifier that cannot belong to a coach, or an answer that cannot be read, is reported as a missing coach (404).
export async function getTrainerById({ id, signal } = {}) {
  if (!/^\d+$/.test(String(id ?? ''))) throw new ApiError({ status: 404 });
  const trainer = buildTrainer(await apiGet(`/catalog/trainers/${encodeURIComponent(id)}/`, { signal }));
  if (!trainer) throw new ApiError({ status: 404 });
  return trainer;
}

// Load the free slots of a coach on one day; the date is a YYYY-MM-DD text.
export async function getTrainerSlots(id, date, { signal } = {}) {
  return buildSlots(await apiGet(`/catalog/trainers/${encodeURIComponent(id)}/slots/`, { query: { date }, signal }));
}

// Load the coaching sessions of the signed-in member.
export async function getMySessions({ signal } = {}) {
  return buildSessions(await apiGet('/catalog/sessions/', { signal }));
}

// Reserve a slot; the optional focus area and note are left out when they are empty.
export async function bookSession({ trainerId, scheduledAt, focusArea, notes }, { signal } = {}) {
  const body = { trainer_id: trainerId, scheduled_at: scheduledAt, ...(focusArea ? { focus_area: focusArea } : {}), ...(notes ? { notes } : {}) };
  return buildSession(await apiPostJson('/catalog/sessions/', body, { signal }));
}

// Cancel an upcoming session and return it with its new status.
export async function cancelSession(id, { signal } = {}) {
  return buildSession(await apiPostJson(`/catalog/sessions/${encodeURIComponent(id)}/cancel/`, undefined, { signal }));
}

// Send the review of a coach; the comment is left out when it is empty.
// The answer of the backend carries the message to show, because the review waits for the approval of the gym.
export async function reviewTrainer(id, { rating, comment }, { signal } = {}) {
  const answer = await apiPostJson(`/catalog/trainers/${encodeURIComponent(id)}/review/`, { rating, ...(comment ? { comment } : {}) }, { signal });
  return typeof answer?.detail === 'string' ? answer.detail : '';
}
