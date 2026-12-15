// Import the HTTP helpers, the model builders and the photo form builder.
import { apiGet, apiPatchJson, apiPostForm, apiPostJson } from './httpClient';
import { buildAdminTrainer, buildTrainerBody, buildTrainerStats } from '../utils/buildAdminTrainerModel';
import { buildImageForm } from '../utils/buildImageForm';

// Base path of the trainer endpoints of the admin console.
const BASE = '/admin/trainers';

// Read a list answer: a plain list, or an object that holds the list in "results".
const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);

// Load the trainers; only the filters that have a value are sent.
export async function getAdminTrainers({ status, search, signal } = {}) {
  const raw = await apiGet(`${BASE}/`, { query: { status, search }, signal });
  return toList(raw).map(buildAdminTrainer);
}

// Load the figures of the statistic tiles.
export async function getAdminTrainerStats({ signal } = {}) {
  return buildTrainerStats(await apiGet(`${BASE}/stats/`, { signal }));
}

// Create a trainer from validated form values and return the trainer built from the answer.
export async function createAdminTrainer({ values }) {
  return buildAdminTrainer(await apiPostJson(`${BASE}/`, buildTrainerBody(values)));
}

// Change a trainer with the body of changed fields and return the trainer built from the answer.
export async function updateAdminTrainer({ id, changes }) {
  return buildAdminTrainer(await apiPatchJson(`${BASE}/${encodeURIComponent(id)}/`, changes));
}

// Upload the photo of a trainer and return the trainer built from the answer.
export async function uploadAdminTrainerPhoto({ id, file }) {
  return buildAdminTrainer(await apiPostForm(`${BASE}/${encodeURIComponent(id)}/photo/`, buildImageForm(file)));
}

// Open the coach portal sign-in of a trainer or reset it. Without a password the backend creates one and emails it, so the request has no body;
// with a password the body carries it. The answer is the confirmation sentence of the backend (empty text when missing).
export async function grantTrainerPortalAccess({ id, password }) {
  const path = `${BASE}/${encodeURIComponent(id)}/portal-access/`;
  const raw = password ? await apiPostJson(path, { password }) : await apiPostJson(path);
  return typeof raw?.detail === 'string' ? raw.detail : '';
}
