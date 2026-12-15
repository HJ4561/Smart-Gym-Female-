// Import the HTTP helpers and the error type.
import { ApiError, apiDelete, apiGet, apiPostJson } from "./httpClient";
// Import the model builders.
import { buildScan } from "../utils/buildScanModel";
import {
  buildMeal,
  buildMeals,
  buildNutritionist,
  buildNutritionists,
  buildPlan,
  buildPlans,
  buildSummary,
  buildWater,
  calculateKcal,
} from "../utils/buildNutritionModel";

// Load the plan of the member; a member without a plan (404) gets null.
export async function getActivePlan({ signal } = {}) {
  try {
    return buildPlan(await apiGet("/nutrition/plan/", { signal }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

// Load every active plan of the member, one per specialist, newest first; an answer that is not a list gives an empty list.
export async function getPlans({ signal } = {}) {
  return buildPlans(await apiGet("/nutrition/plans/", { signal }));
}

// Load the directory of nutrition specialists, narrowed by the search text, a specialty and the flags that must hold (taking clients, verified).
// An empty filter is not sent, so a call without filters returns every specialist.
export async function getNutritionists({
  q,
  specialty,
  accepting,
  verified,
  signal,
} = {}) {
  const query = {
    q: q || undefined,
    specialty: specialty || undefined,
    accepting: accepting ? "true" : undefined,
    verified: verified ? "true" : undefined,
  };
  return buildNutritionists(
    await apiGet("/nutrition/nutritionists/", { query, signal }),
  );
}

// Load one specialist by the numeric identifier of the backend.
// An identifier that cannot belong to a specialist, or an answer that cannot be read, is reported as a missing specialist (404).
export async function getNutritionistById({ id, signal } = {}) {
  if (!/^\d+$/.test(String(id ?? ""))) throw new ApiError({ status: 404 });
  const nutritionist = buildNutritionist(
    await apiGet(`/nutrition/nutritionists/${encodeURIComponent(id)}/`, {
      signal,
    }),
  );
  if (!nutritionist) throw new ApiError({ status: 404 });
  return nutritionist;
}

// Load the plan, the summary and the meals of today at the same time.
// A member without a plan gets plan null; a failed summary or meals request rejects so the tracker can show its own error state.
export async function getNutritionTracker({ signal } = {}) {
  const [plan, summary, meals] = await Promise.all([
    getActivePlan({ signal }),
    apiGet("/nutrition/summary/", { signal }),
    apiGet("/nutrition/meals/", { signal }),
  ]);
  return { plan, summary: buildSummary(summary), meals: buildMeals(meals) };
}

// Log a meal of today; the calories are calculated from the macros and the macros travel as numbers.
export async function logMeal(
  { type, name, calories, protein, carbs, fats },
  { signal } = {},
) {
  // The calories the member typed win; an empty field is worked out from the macros.
  const typed = String(calories ?? '').trim();
  const body = {
    meal_type: type,
    description: String(name ?? '').trim(),
    calories: typed === '' ? calculateKcal({ protein, carbs, fats }) : Number(typed),
    protein_g: Number(protein) || 0,
    carbs_g: Number(carbs) || 0,
    fats_g: Number(fats) || 0,
  };
  return buildMeal(await apiPostJson("/nutrition/meals/", body, { signal }));
}

// Remove one logged meal.
export async function removeMeal(id, { signal } = {}) {
  await apiDelete(`/nutrition/meals/${encodeURIComponent(id)}/`, { signal });
}

// Add water to the total of today and return the new total.
export async function addWater(amountMl, { signal } = {}) {
  return buildWater(
    await apiPostJson("/nutrition/water/", { amount_ml: amountMl }, { signal }),
  );
}

// Ask a specialist for a plan with the chosen goal; the answer is the new plan.
export async function requestPlan({ nutritionistId, goal }, { signal } = {}) {
  return buildPlan(
    await apiPostJson(
      "/nutrition/plan/request/",
      { nutritionist_id: nutritionistId, goal },
      { signal },
    ),
  );
}

// Load the latest body composition (DEXA) scan of the member; a member without a scan (404) or an answer without a scan gets null.
export async function getLatestBodyScan({ signal } = {}) {
  try {
    const scan = buildScan(await apiGet("/nutrition/dexa/latest/", { signal }));
    return scan.id === null && !scan.date ? null : scan;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
