// Import the HTTP helpers, the model builders and the helpers of the shared models.
import { apiGet, apiPatchJson, apiPostForm, apiPostJson } from './httpClient';
import { buildClientDetail, buildClientRows, buildNutritionProfile, toList } from '../utils/buildNutritionPortalModel';
import { buildAdminNutritionPlan } from '../utils/buildAdminNutritionPlanModel';
import { buildScan, buildScanBody } from '../utils/buildScanModel';
import { readApprovalNotice } from '../utils/readApprovalState';
import { buildImageForm } from '../utils/buildImageForm';

// Base path of the endpoints of the nutrition portal.
const BASE = '/nutritionist';

// Load the public profile and the counters of the signed-in nutritionist.
export async function getNutritionProfile({ signal } = {}) {
  return buildNutritionProfile(await apiGet(`${BASE}/me/`, { signal }));
}

// Change the public profile; the answer tells whether the change went live or waits for an administrator.
// A change that only concerns taking new clients applies at once, any other field waits; "notice" holds the sentence of the backend for a change that waits.
export async function updateNutritionProfile({ changes }) {
  const answer = await apiPatchJson(`${BASE}/me/`, changes);
  return { notice: readApprovalNotice(answer) };
}

// Upload the photo of the public profile; the new photo waits for an administrator.
export async function uploadNutritionPhoto({ file }) {
  const answer = await apiPostForm(`${BASE}/me/photo/`, buildImageForm(file));
  return { notice: readApprovalNotice(answer) };
}

// Load the clients; only the filters that have a value are sent.
export async function getNutritionClients({ status, q, signal } = {}) {
  return buildClientRows(await apiGet(`${BASE}/clients/`, { query: { status, q }, signal }));
}

// Load one client with the plans, the body scans and the meals of the last days.
export async function getNutritionClient({ memberId, signal }) {
  return buildClientDetail(await apiGet(`${BASE}/clients/${encodeURIComponent(memberId)}/`, { signal }));
}

// Load the plans of the nutritionist, optionally for one status.
export async function getNutritionPlans({ status, signal } = {}) {
  const raw = await apiGet(`${BASE}/plans/`, { query: { status }, signal });
  return toList(raw).map(buildAdminNutritionPlan);
}

// Change a plan with the body of changed fields; the member is told at once.
export async function updateNutritionPlan({ id, changes }) {
  return buildAdminNutritionPlan(await apiPatchJson(`${BASE}/plans/${encodeURIComponent(id)}/`, changes));
}

// Record a body scan of a client and return the scan built from the answer; the backend sets the date and tells the member.
export async function createNutritionScan({ memberId, values }) {
  return buildScan(await apiPostJson(`${BASE}/clients/${encodeURIComponent(memberId)}/scans/`, buildScanBody(values)));
}
