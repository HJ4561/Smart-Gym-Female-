// Import the HTTP helpers, the public plans call and the model builders.
import { apiGet, apiPostJson } from './httpClient';
import { getPlans } from './plans.api';
import { buildBulkApproveResult, buildRegistration, buildRegistrationDetail, buildRegistrationStats } from '../utils/buildRegistrationModel';
import { t as tr } from '../i18n/translate';

// Base path of the registration endpoints of the admin console.
const BASE = '/admin/registrations-api/registrations';

// Load the plan names by identifier; a failed request is swallowed so the rows show "Plan {id}" instead.
async function loadPlanNames(signal) {
  try {
    const plans = await getPlans({ signal });
    const list = Array.isArray(plans) ? plans : Array.isArray(plans?.results) ? plans.results : [];
    return Object.fromEntries(list.filter((plan) => plan && plan.id !== undefined && plan.id !== null).map((plan) => [plan.id, plan.display_name || plan.name || tr(`Plan ${plan.id}`)]));
  } catch (error) {
    // A cancelled request must stay cancelled.
    if (error?.name === 'AbortError') throw error;
    return {};
  }
}

// Load the signups of a status together with the plan names; the backend does not page this list.
export async function getAdminRegistrations({ status, search, signal } = {}) {
  const [raw, planNames] = await Promise.all([apiGet(`${BASE}/`, { query: { status, search: search || undefined }, signal }), loadPlanNames(signal)]);
  const results = Array.isArray(raw?.results) ? raw.results : [];
  return { registrations: results.map((item) => buildRegistration(item, planNames)), count: Number.isFinite(raw?.count) ? raw.count : results.length };
}

// Load the figures of the statistic tiles.
export async function getAdminRegistrationStats({ signal } = {}) {
  return buildRegistrationStats(await apiGet(`${BASE}/stats/`, { signal }));
}

// Load the payment details of one signup.
export async function getAdminRegistrationDetail({ id, signal }) {
  return buildRegistrationDetail(await apiGet(`${BASE}/${encodeURIComponent(id)}/`, { signal }));
}

// Approve a signup whose payment is confirmed; the body is empty.
export async function approveAdminRegistration({ id }) {
  await apiPostJson(`${BASE}/${encodeURIComponent(id)}/approve/`);
}

// Reject a signup with an optional reason and an optional refund; empty values are left out.
export async function rejectAdminRegistration({ id, reason, refund }) {
  const body = {};
  if (reason) body.reason = reason;
  if (refund) body.refund = true;
  const raw = await apiPostJson(`${BASE}/${encodeURIComponent(id)}/reject/`, body);
  return { refunded: raw?.refunded === true };
}

// Approve every paid signup, or only the ones of today.
export async function bulkApproveAdminRegistrations({ onlyToday }) {
  return buildBulkApproveResult(await apiPostJson(`${BASE}/bulk-approve/`, onlyToday ? { only_today: true } : {}));
}
