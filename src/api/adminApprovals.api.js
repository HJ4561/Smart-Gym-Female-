// Import the HTTP helpers and the model builders.
import { apiGet, apiPostJson } from './httpClient';
import { buildApprovalCounts, buildApprovalDetail, buildApprovalList } from '../utils/buildApprovalModel';

// Base path of the approvals endpoints of the admin console.
const BASE = '/admin/approvals';

// Load one page of the queue; every filter is applied by the backend, and empty filters are left out of the address.
export async function getApprovals({ status, type, kind, q, page, signal } = {}) {
  return buildApprovalList(await apiGet(`${BASE}/`, { query: { status, type, kind, q: q || undefined, page: page > 1 ? page : undefined }, signal }));
}

// Load the number of requests that wait for a decision.
export async function getApprovalCounts({ signal } = {}) {
  return buildApprovalCounts(await apiGet(`${BASE}/counts/`, { signal }));
}

// Load one request with its live values, its proposed values and the fields that may be edited; "waiting" tells whether the request is still open.
export async function getApprovalDetail({ id, waiting, signal }) {
  return buildApprovalDetail(await apiGet(`${BASE}/${encodeURIComponent(id)}/`, { signal }), { waiting });
}

// Approve a request; "payload" holds the values the administrator changed and "note" is an optional message to the person.
export function approveApproval({ id, payload, note }) {
  const body = {};
  if (payload && Object.keys(payload).length > 0) body.payload = payload;
  if (note) body.note = note;
  return apiPostJson(`${BASE}/${encodeURIComponent(id)}/approve/`, body);
}

// Reject a request; the note is required and tells the person what to fix.
export function rejectApproval({ id, note }) {
  return apiPostJson(`${BASE}/${encodeURIComponent(id)}/reject/`, { note });
}
