// Import the number reader that the models share.
import { toNumber } from './buildDashboardModel';

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

// Build one day of the meals of a member; a day without a date text gives null.
// The number of meals is the length of the meals list; missing numbers become zero.
function buildMealDay(raw) {
  const source = isObject(raw) ? raw : {};
  const date = typeof source.date === 'string' ? source.date.trim() : '';
  if (!date) return null;
  return {
    date,
    mealCount: Array.isArray(source.meals) ? source.meals.length : 0,
    calories: toNumber(source.calories),
    protein: toNumber(source.protein_g),
    carbs: toNumber(source.carbs_g),
    fats: toNumber(source.fats_g),
    waterMl: toNumber(source.water_ml),
  };
}

// Build the days of the meals of a member from the answer of the backend: a plain list or an object that holds the list in "results".
// Days without a date are dropped; it never throws.
export function buildAdminMeals(raw) {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : [];
  return list.map(buildMealDay).filter(Boolean);
}
