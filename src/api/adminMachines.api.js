// Import the HTTP helpers and the model builders.
import { apiDelete, apiGet, apiPatchJson, apiPostJson, apiPostForm } from './httpClient';
import { buildAdminMachine, buildMachineBody, buildMachineCategories, buildMachineStats } from '../utils/buildAdminMachineModel';

// Base path of the machine endpoints of the admin console.
const BASE = '/admin/machines';

// Read a list answer: a plain list, or an object that holds the list in "results".
const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);

// Load the machines; only the filters that have a value are sent.
export async function getAdminMachines({ status, category, q, signal } = {}) {
  const raw = await apiGet(`${BASE}/`, { query: { status, category, q }, signal });
  return toList(raw).map(buildAdminMachine);
}

// Load the figures of the statistic tiles.
export async function getAdminMachineStats({ signal } = {}) {
  return buildMachineStats(await apiGet(`${BASE}/stats/`, { signal }));
}

// Load the categories and the muscles of the form and of the category select.
export async function getAdminMachineCategories({ signal } = {}) {
  return buildMachineCategories(await apiGet(`${BASE}/categories/`, { signal }));
}

// Create a machine from validated form values; the answer carries the machine with its QR tag.
export async function createAdminMachine({ values }) {
  return buildAdminMachine(await apiPostJson(`${BASE}/`, buildMachineBody(values)));
}

// Change a machine with the body of changed fields and return the machine built from the answer.
export async function updateAdminMachine({ id, changes }) {
  return buildAdminMachine(await apiPatchJson(`${BASE}/${encodeURIComponent(id)}/`, changes));
}

// Upload the machine photo (JPEG, PNG or WebP, under 4 MB); it is saved at once and members see it in the Machine Guide.
export async function uploadAdminMachineImage({ id, file }) {
  const form = new FormData();
  form.append('image', file);
  return buildAdminMachine(await apiPostForm(`${BASE}/${encodeURIComponent(id)}/image/`, form));
}

// Issue a new QR tag for a machine; the old printed QR stops working. The request has no body.
export async function regenerateAdminMachineQr({ id }) {
  return buildAdminMachine(await apiPostJson(`${BASE}/${encodeURIComponent(id)}/regenerate-qr/`));
}

// Delete a machine; the backend refuses when members already logged sets on it.
export async function deleteAdminMachine({ id }) {
  await apiDelete(`${BASE}/${encodeURIComponent(id)}/`);
}
