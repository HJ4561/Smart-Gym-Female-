// Import the HTTP helpers and the model builders.
import { apiDelete, apiGet, apiPatchJson, apiPostJson } from './httpClient';
import { buildAdminClass, buildClassBody, buildClassStats, buildRosterModel } from '../utils/buildAdminClassModel';

// Base path of the class endpoints of the admin console.
const BASE = '/classes/admin';

// Read a list answer: a plain list, or an object that holds the list in "results".
const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);

// Load the weekly classes; paused classes are asked for only when requested and only the filters that have a value are sent.
// The filters are the search text, the category, the level, the trainer (id), "true" or "false" for paid classes and the weekday number (0 is Monday).
// Items without a valid weekday are skipped.
export async function getAdminClasses({ includePaused, q, category, level, trainer, paid, day, signal } = {}) {
  const query = {
    include_paused: includePaused ? 1 : undefined,
    q: q || undefined,
    category: category || undefined,
    level: level || undefined,
    trainer: trainer || undefined,
    paid: paid || undefined,
    day: day || undefined,
  };
  const raw = await apiGet(`${BASE}/`, { query, signal });
  return toList(raw).map(buildAdminClass).filter(Boolean);
}

// Load the figures of the statistic tiles.
export async function getAdminClassStats({ signal } = {}) {
  return buildClassStats(await apiGet('/classes/stats/', { signal }));
}

// Create a class from validated form values and return the class built from the answer.
export async function createAdminClass({ values }) {
  return buildAdminClass(await apiPostJson(`${BASE}/`, buildClassBody(values)));
}

// Change a class with the body of changed fields and return the class built from the answer.
export async function updateAdminClass({ id, changes }) {
  return buildAdminClass(await apiPatchJson(`${BASE}/${encodeURIComponent(id)}/`, changes));
}

// Delete a class; the booked members are notified by the backend and the answer has no body.
export async function deleteAdminClass({ id }) {
  await apiDelete(`${BASE}/${encodeURIComponent(id)}/`);
}

// Load the roster of a class: the class and its booked and waitlisted members.
export async function getAdminClassRoster({ id, signal }) {
  return buildRosterModel(await apiGet(`${BASE}/${encodeURIComponent(id)}/roster/`, { signal }));
}

// Remove one member from a class with an empty body and return the confirmation sentence of the backend.
export async function removeAdminClassMember({ classId, enrollmentId }) {
  const raw = await apiPostJson(`${BASE}/${encodeURIComponent(classId)}/roster/${encodeURIComponent(enrollmentId)}/remove/`);
  return typeof raw?.detail === 'string' ? raw.detail : '';
}
