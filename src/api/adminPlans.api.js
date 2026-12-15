// Import the HTTP helpers and the model builders.
import { apiDelete, apiGet, apiPatchJson, apiPostJson } from './httpClient';
import { buildAdminPlan, buildAdminPlanBody } from '../utils/buildAdminPlanModel';

// Path of the plan endpoints of the website content editor.
const BASE = '/admin/site-content/plans';

// Load every plan of the catalog, hidden plans included, in the order of the backend.
export async function getAdminPlans({ signal } = {}) {
  const raw = await apiGet(`${BASE}/`, { signal });
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : [];
  return { plans: list.map(buildAdminPlan) };
}

// Create a plan from the values of the new plan form and return the plan built from the answer.
export async function createAdminPlan({ values }) {
  return buildAdminPlan(await apiPostJson(`${BASE}/`, buildAdminPlanBody(values, { includeCode: true })));
}

// Change a plan and return the plan built from the answer; only the changed values are sent.
export async function updateAdminPlan({ id, changes }) {
  return buildAdminPlan(await apiPatchJson(`${BASE}/${encodeURIComponent(id)}/`, buildAdminPlanBody(changes)));
}

// Delete a plan that nobody has signed up for; the backend refuses a plan that is in use and explains that it has to be hidden instead.
export async function deleteAdminPlan({ id }) {
  await apiDelete(`${BASE}/${encodeURIComponent(id)}/`);
}
