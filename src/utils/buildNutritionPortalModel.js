// Import the number reader, the readers of the shared models and the humanizer.
import { toNumber } from './buildDashboardModel';
import { buildAdminNutritionist } from './buildAdminNutritionistModel';
import { buildAdminNutritionPlan } from './buildAdminNutritionPlanModel';
import { buildScan, sortScans } from './buildScanModel';
import { humanizeCode } from './humanizeCode';

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');
// Read a list answer: a plain list, or an object that holds the list in "results".
export const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);
// Return the first value that is a number, or null when none is.
const firstNumber = (...values) => {
  for (const value of values) {
    const number = toNumber(value, null);
    if (number !== null) return number;
  }
  return null;
};

// Build the counters of the home page from the statistics of the nutritionist.
export function buildNutritionStats(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    activeClients: toNumber(source.active_clients),
    toReview: toNumber(source.to_review),
    paused: toNumber(source.paused),
    completed: toNumber(source.completed),
    awaitingPayment: toNumber(source.awaiting_payment),
  };
}

// Build the public profile of the nutritionist and the counters from the answer of the profile endpoint.
// "pendingChange" holds the fields of an edit that waits for an administrator, or null when nothing waits.
export function buildNutritionProfile(raw) {
  const source = isObject(raw) ? raw : {};
  const profile = isObject(source.profile) ? source.profile : {};
  const person = buildAdminNutritionist(profile);
  return {
    profile: { ...person, photoUrl: person.photoUrl || toText(profile.image_url) || toText(profile.image) },
    pendingChange: isObject(profile.pending_change) && Object.keys(profile.pending_change).length ? profile.pending_change : null,
    stats: buildNutritionStats(source.stats),
  };
}

// Build one row of the list of clients; the answer may hold the member and the newest plan as nested objects or as flat fields.
export function buildClientRow(raw) {
  const source = isObject(raw) ? raw : {};
  const member = isObject(source.member) ? source.member : {};
  const plan = isObject(source.plan) ? source.plan : isObject(source.latest_plan) ? source.latest_plan : {};
  const goal = toText(source.goal) || toText(plan.goal);
  const status = toText(source.status) || toText(source.plan_status) || toText(plan.status);
  return {
    id: source.member_id ?? member.id ?? source.id ?? null,
    name: toText(source.member_name) || toText(member.name) || toText(source.name) || (typeof source.member === 'string' ? toText(source.member) : ''),
    email: toText(source.member_email) || toText(member.email) || toText(source.email),
    goalLabel: toText(source.goal_label) || toText(plan.goal_label) || humanizeCode(goal),
    calories: firstNumber(source.target_calories, plan.target_calories),
    protein: firstNumber(source.target_protein_g, plan.target_protein_g),
    status,
    mealsLogged: firstNumber(source.meals_logged_14d, source.meals_14d, source.meals_logged, source.meals_count),
  };
}

// Build the list of clients from the answer; rows without a member id cannot be opened and are dropped.
export function buildClientRows(raw) {
  return toList(raw).map(buildClientRow).filter((row) => row.id !== null);
}

// Build one logged meal of a day.
function buildMealEntry(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    id: source.id ?? null,
    type: toText(source.meal_type) || toText(source.type) || toText(source.meal),
    // The backend names what the member ate "description" (MealLog.description).
    name: toText(source.description) || toText(source.name) || toText(source.food_name) || toText(source.title),
    typeLabel: toText(source.meal_label),
    calories: toNumber(source.calories),
    protein: toNumber(source.protein_g),
    carbs: toNumber(source.carbs_g),
    fats: toNumber(source.fats_g),
    loggedAt: toText(source.logged_at),
  };
}

// Build one day of the meals of a client with its totals and its logged meals; a day without a date is dropped.
function buildMealDay(raw) {
  const source = isObject(raw) ? raw : {};
  const date = toText(source.date);
  if (!date) return null;
  const totals = isObject(source.totals) ? source.totals : source;
  const entries = Array.isArray(source.meals) ? source.meals.map(buildMealEntry) : [];
  return {
    date,
    calories: toNumber(totals.calories),
    protein: toNumber(totals.protein_g),
    carbs: toNumber(totals.carbs_g),
    fats: toNumber(totals.fats_g),
    waterMl: toNumber(totals.water_ml),
    entries,
    mealCount: entries.length,
  };
}

// Average of a list of numbers rounded to a whole number; an empty list gives zero.
const averageOf = (values) => (values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0);

// Build the figures above the client page: the days with a logged meal, and the averages against the targets of the newest plan.
// The figures that the backend sends are used first; the others are worked out from the days of the meals.
function buildClientSummary(source, days, plan) {
  // The backend sends the figures of the last fortnight in "last_14_days" (apps/nutrition/portal.py → client).
  const averages = isObject(source.last_14_days) ? source.last_14_days
    : isObject(source.averages) ? source.averages : isObject(source.summary) ? source.summary : {};
  const targets = isObject(source.targets) ? source.targets : averages;
  const logged = days.filter((day) => day.mealCount > 0 || day.calories > 0);
  return {
    daysLogged: firstNumber(source.days_logged, averages.days_logged) ?? logged.length,
    daysWindow: firstNumber(source.window_days, averages.days) ?? 14,
    averageCalories: firstNumber(averages.calories, averages.avg_calories, source.avg_calories) ?? averageOf(logged.map((day) => day.calories)),
    averageProtein: firstNumber(averages.protein_g, averages.avg_protein_g, source.avg_protein_g) ?? averageOf(logged.map((day) => day.protein)),
    averageWater: firstNumber(averages.water_ml, averages.avg_water_ml, source.avg_water_ml) ?? averageOf(logged.map((day) => day.waterMl)),
    targetCalories: firstNumber(targets.calories, targets.target_calories) ?? plan?.calories ?? null,
    targetProtein: firstNumber(targets.protein_g, targets.target_protein_g) ?? plan?.protein ?? null,
  };
}

// Build the page of one client from the answer of the detail endpoint; it never throws for missing or wrongly typed fields.
export function buildClientDetail(raw) {
  const source = isObject(raw) ? raw : {};
  const member = isObject(source.member) ? source.member : {};
  const memberId = member.id ?? source.member_id ?? source.id ?? null;
  const memberName = toText(member.name) || toText(member.full_name) || toText(source.member_name) || (typeof source.member === 'string' ? toText(source.member) : '');
  const plans = toList(source.plans).map((item) => {
    const plan = buildAdminNutritionPlan(item);
    return { ...plan, memberId: plan.memberId ?? memberId, memberName: plan.memberName || memberName };
  });
  // The meals arrive day by day in "days" (newest first); older answers called the list "meals".
  const days = toList(Array.isArray(source.days) ? source.days : source.meals).map(buildMealDay).filter(Boolean);
  const newest = plans.find((plan) => plan.status === 'active') ?? plans[0] ?? null;
  const membership = isObject(source.membership) ? source.membership : {};
  return {
    member: {
      id: memberId,
      name: memberName,
      email: toText(member.email) || toText(source.member_email),
      phone: toText(member.phone) || toText(source.member_phone),
      membershipPlan: toText(membership.plan) || toText(source.membership_plan) || toText(member.plan),
    },
    plans,
    scans: sortScans(toList(source.scans).map(buildScan)),
    meals: days,
    summary: buildClientSummary(source, days, newest),
  };
}

// Build the body of a change of the public profile from validated values: only the fields that differ from the saved profile are included.
// A number that was left empty is not sent, because the backend gives no way to clear it.
export function buildProfileChanges(values, original) {
  const changes = {};
  if (values.title !== original.title) changes.title = values.title;
  if (values.credentials !== original.credentials) changes.credentials = values.credentials;
  if (values.bio !== original.bio) changes.bio = values.bio;
  if (values.hourlyRate !== null && values.hourlyRate !== original.hourlyRate) changes.hourly_rate = values.hourlyRate;
  if (values.yearsExperience !== null && values.yearsExperience !== original.yearsExperience) changes.years_experience = values.yearsExperience;
  if (values.specialties.join('\n') !== original.specialties.join('\n')) changes.specialties = values.specialties;
  return changes;
}
