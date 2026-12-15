// Import the HTTP helpers and the model builders.
import { apiDelete, apiGet, apiPatchJson, apiPostJson } from './httpClient';
import { buildAdminStaffMember, buildStaffBody, buildStaffFollowUp, buildStaffStats } from '../utils/buildAdminStaffModel';

// Base path of the staff endpoints of the admin console.
const BASE = '/admin/staff';

// Read a list answer: a plain list, or an object that holds the list in "results".
const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);

// Load the staff roster; only the filters that have a value are sent.
export async function getAdminStaff({ role, status, search, signal } = {}) {
  const raw = await apiGet(`${BASE}/`, { query: { role, status, search }, signal });
  return toList(raw).map(buildAdminStaffMember);
}

// Load the figures of the statistic tiles.
export async function getAdminStaffStats({ signal } = {}) {
  return buildStaffStats(await apiGet(`${BASE}/stats/`, { signal }));
}

// Create a staff member from validated form values and return the member built from the answer.
// The creation request does not accept a status or notes, so they follow in a second request; when that request fails the member still exists and is returned with "followUpFailed" set.
export async function createAdminStaffMember({ values }) {
  const created = buildAdminStaffMember(await apiPostJson(`${BASE}/`, buildStaffBody(values)));
  const followUp = buildStaffFollowUp(values);
  if (Object.keys(followUp).length === 0 || created.id === null) return created;
  try {
    return buildAdminStaffMember(await apiPatchJson(`${BASE}/${encodeURIComponent(created.id)}/`, followUp));
  } catch {
    return { ...created, followUpFailed: true };
  }
}

// Change a staff member with the body of changed fields and return the member built from the answer.
export async function updateAdminStaffMember({ id, changes }) {
  return buildAdminStaffMember(await apiPatchJson(`${BASE}/${encodeURIComponent(id)}/`, changes));
}

// Remove a staff member from the team; the backend refuses when the member has records the gym must keep.
export async function deleteAdminStaffMember({ id }) {
  await apiDelete(`${BASE}/${encodeURIComponent(id)}/`);
}

// Email a new temporary password to an admin or a manager; the result is the detail sentence of the answer.
export async function sendAdminStaffSignIn({ id }) {
  const raw = await apiPostJson(`${BASE}/${encodeURIComponent(id)}/send-sign-in/`);
  return typeof raw?.detail === 'string' ? raw.detail : '';
}

// Reset the 2-step verification of a staff member who lost the phone; the result is the detail sentence of the answer.
export async function resetAdminStaffTwoFactor({ id }) {
  const raw = await apiPostJson(`${BASE}/${encodeURIComponent(id)}/reset-2fa/`);
  return typeof raw?.detail === 'string' ? raw.detail : '';
}

// Pick the list of module entries out of an answer: a plain list, or an object that holds it under "results", "modules", "items" or "data".
const toModuleEntries = (raw) => {
  if (Array.isArray(raw)) return raw;
  for (const name of ['results', 'modules', 'items', 'data']) {
    if (Array.isArray(raw?.[name])) return raw[name];
  }
  // An object that maps each module key to its label is turned into the same list of entries.
  if (raw && typeof raw === 'object') {
    return Object.entries(raw)
      .filter(([, label]) => typeof label === 'string')
      .map(([key, label]) => ({ key, label }));
  }
  return [];
};

// Turn one entry into { key, label }; an entry may be a plain key, or an object whose key sits under "key", "value", "id", "code" or "name".
const toModule = (item) => {
  if (typeof item === 'string') return { key: item, label: item };
  if (!item || typeof item !== 'object') return null;
  const key = [item.key, item.value, item.id, item.code, item.name].find((candidate) => typeof candidate === 'string' && candidate);
  if (!key) return null;
  const label = [item.label, item.title, item.name].find((candidate) => typeof candidate === 'string' && candidate);
  return { key, label: label ?? key };
};

// Load the front desk modules that can be ticked for a receptionist; every entry is { key, label }.
export async function getAdminStaffModules({ signal } = {}) {
  const raw = await apiGet(`${BASE}/modules/`, { signal });
  return toModuleEntries(raw).map(toModule).filter(Boolean);
}
