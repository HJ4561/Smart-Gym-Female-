// Import the HTTP helpers, the model builders and the photo form builder.
import { apiDelete, apiGet, apiPatchJson, apiPostForm, apiPostJson } from './httpClient';
import { buildAdminNutritionPlan, buildPlanCreateBody } from '../utils/buildAdminNutritionPlanModel';
import { buildAdminNutritionist, buildNutritionistBody } from '../utils/buildAdminNutritionistModel';
import { buildScan, buildScanBody, sortScans } from '../utils/buildScanModel';
import { buildAdminMeals } from '../utils/buildAdminMealsModel';
import { buildImageForm } from '../utils/buildImageForm';

// Base path of the nutrition endpoints of the admin console.
const BASE = '/admin/nutrition';

// Read a list answer: a plain list, or an object that holds the list in "results".
const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);

// Load the nutrition plans; only the filters that have a value are sent.
export async function getAdminPlans({ status, q, signal } = {}) {
  const raw = await apiGet(`${BASE}/plans/`, { query: { status, q }, signal });
  return toList(raw).map(buildAdminNutritionPlan);
}

// Change a plan with the body of changed fields and return the plan built from the answer; saving marks the plan as reviewed.
export async function updateAdminPlan({ id, changes }) {
  return buildAdminNutritionPlan(await apiPatchJson(`${BASE}/plans/${encodeURIComponent(id)}/`, changes));
}

// Create a plan for a member from validated form values and return the plan built from the answer; the plan is active at once.
export async function createAdminPlan({ values }) {
  return buildAdminNutritionPlan(await apiPostJson(`${BASE}/plans/`, buildPlanCreateBody(values)));
}

// Delete a plan; meal logs and scans stay, and the backend refuses a plan that the member has paid for.
export async function deleteAdminPlan({ id }) {
  await apiDelete(`${BASE}/plans/${encodeURIComponent(id)}/`);
}

// Load the nutritionists; the search is sent only when it has a value.
export async function getAdminNutritionists({ search, signal } = {}) {
  const raw = await apiGet(`${BASE}/nutritionists/`, { query: { search }, signal });
  return toList(raw).map(buildAdminNutritionist);
}

// Create a nutritionist from validated form values and return the nutritionist built from the answer.
export async function createAdminNutritionist({ values }) {
  return buildAdminNutritionist(await apiPostJson(`${BASE}/nutritionists/`, buildNutritionistBody(values)));
}

// Change a nutritionist with the body of changed fields and return the nutritionist built from the answer.
export async function updateAdminNutritionist({ id, changes }) {
  return buildAdminNutritionist(await apiPatchJson(`${BASE}/nutritionists/${encodeURIComponent(id)}/`, changes));
}

// Delete a nutritionist; the backend refuses when the nutritionist still has plans on record.
export async function deleteAdminNutritionist({ id }) {
  await apiDelete(`${BASE}/nutritionists/${encodeURIComponent(id)}/`);
}

// Upload the photo of a nutritionist and return the nutritionist built from the answer.
export async function uploadAdminNutritionistPhoto({ id, file }) {
  return buildAdminNutritionist(await apiPostForm(`${BASE}/nutritionists/${encodeURIComponent(id)}/photo/`, buildImageForm(file)));
}

// Load the body scans of a member, newest first.
export async function getAdminBodyScans({ memberId, signal }) {
  const raw = await apiGet(`${BASE}/members/${encodeURIComponent(memberId)}/scans/`, { signal });
  return sortScans(toList(raw).map(buildScan));
}

// Record a body scan of a member and return the scan built from the answer; the backend sets the date.
export async function createAdminBodyScan({ memberId, values }) {
  return buildScan(await apiPostJson(`${BASE}/members/${encodeURIComponent(memberId)}/scans/`, buildScanBody(values)));
}

// Load the daily meals and water of a member for the last days.
export async function getAdminMemberMeals({ memberId, days, signal }) {
  const raw = await apiGet(`${BASE}/members/${encodeURIComponent(memberId)}/meals/`, { query: { days }, signal });
  return buildAdminMeals(raw);
}
