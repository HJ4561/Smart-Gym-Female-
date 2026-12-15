// Import the HTTP helpers and the model builders.
import { apiDelete, apiGet, apiPatchJson, apiPostJson } from './httpClient';
import { buildMemberActionBody, buildMemberFile, buildMemberRow, buildMemberStats, toFailureTexts } from '../utils/buildMemberModel';

// Base path of the member endpoints of the admin console.
const BASE = '/admin/members';

// Load one page of the member directory; only the parameters that have a value are sent.
export async function getAdminMembers({ status, search, page, signal } = {}) {
  const query = {
    status: status && status !== 'all' ? status : undefined,
    search: search || undefined,
    page: page && page > 1 ? page : undefined,
  };
  const raw = await apiGet(`${BASE}/`, { query, signal });
  const results = Array.isArray(raw?.results) ? raw.results : [];
  return {
    count: Number.isFinite(raw?.count) ? raw.count : results.length,
    hasNext: Boolean(raw?.next),
    hasPrevious: Boolean(raw?.previous),
    members: results.map(buildMemberRow),
  };
}

// Load the member counts shown on the chips and in the header.
export async function getAdminMemberStats({ signal } = {}) {
  return buildMemberStats(await apiGet(`${BASE}/stats/`, { signal }));
}

// Load the file of one member.
export async function getAdminMemberFile({ id, signal }) {
  return buildMemberFile(await apiGet(`${BASE}/${encodeURIComponent(id)}/`, { signal }));
}

// Save the name and the phone number of a member and return the confirmation text of the backend.
export async function updateAdminMember({ id, firstName, lastName, phone }) {
  const raw = await apiPatchJson(`${BASE}/${encodeURIComponent(id)}/update/`, { first_name: firstName, last_name: lastName, phone });
  return typeof raw?.detail === 'string' ? raw.detail : '';
}

// Run one action on a member and return the updated member row sent by the backend.
export async function runAdminMemberAction({ id, action, values }) {
  const raw = await apiPostJson(`${BASE}/${encodeURIComponent(id)}/action/`, buildMemberActionBody(action, values));
  return buildMemberRow(raw);
}

// Run a message or a freeze on several members and return the confirmation text, the count and the failures as plain texts.
export async function runAdminBulkAction({ action, ids, values = {} }) {
  const body = { action, member_ids: ids };
  if (action === 'message') {
    body.title = values.title;
    body.message = values.message;
  }
  if (action === 'freeze') body.days = Number(values.days);
  const raw = await apiPostJson(`${BASE}/bulk-action/`, body);
  return {
    detail: typeof raw?.detail === 'string' ? raw.detail : '',
    count: Number.isFinite(raw?.count) ? raw.count : 0,
    errors: toFailureTexts(raw?.errors),
  };
}

// Delete a member. The outcome is "deleted" when the member never paid and "erased" when the account is closed and its personal data removed while the payments are kept; "detail" is the sentence of the backend.
export async function deleteAdminMember({ id }) {
  const raw = await apiDelete(`${BASE}/${encodeURIComponent(id)}/`);
  return { outcome: raw?.outcome === 'erased' ? 'erased' : 'deleted', detail: typeof raw?.detail === 'string' ? raw.detail : '' };
}
