// Import the shared number converter and the time zone of the gym.
import { toNumber } from "./buildDashboardModel";
import { GYM_TIME_ZONE } from "../constants/gymTime";
import { buildCheckoutPath } from "../constants/routes";
import { t as tr } from '../i18n/translate';

// Name used when the backend sends a specialist without a readable name.
const FALLBACK_NAME = "Specialist";
// Name used when the backend sends a plan without a readable name.
const FALLBACK_PLAN_NAME = tr("Nutrition plan");
// Status of a plan that was requested and waits for its payment.
const PENDING_PAYMENT_STATUS = "pending_payment";
// Milliseconds in one minute, used to measure how long ago a meal was logged.
const MINUTE_MS = 60000;

// Goals a member can choose when requesting a plan, in the order they are offered.
export const GOALS = [
  { value: "hypertrophy", label: tr("Muscle gain") },
  { value: "fat_loss", label: tr("Fat loss") },
  { value: "recomp", label: tr("Body recomposition") },
  { value: "maintenance", label: "Maintenance" },
  { value: "endurance", label: "Endurance" },
];

// Formatter that splits a moment into the calendar day, month and year of the gym.
const reviewDateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: GYM_TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Tell whether a value can serve as an identifier: numbers and non-empty texts.
function hasId(value) {
  return (
    (typeof value === "number" && Number.isFinite(value)) ||
    (typeof value === "string" && value.trim() !== "")
  );
}

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Keep a picture address only when it is a web address; anything else becomes an empty text.
function toImageUrl(value) {
  const text = toText(value);
  return /^https?:\/\//i.test(text) ? text : "";
}

// Turn a backend code such as "pre_workout" into readable text such as "Pre workout"; anything that is not a text gives an empty text.
function toReadable(value) {
  const text = toText(value).replace(/_/g, " ");
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : "";
}

// Read a date-time text as milliseconds; NaN when it cannot be read.
function toTime(value) {
  return typeof value === "string" && value.trim() !== ""
    ? new Date(value).getTime()
    : NaN;
}

// Read a price: a number or a text such as "150.00" of zero or more gives a number, anything else gives null.
function toPrice(value) {
  const price = toNumber(value, Number.NaN);
  return Number.isFinite(price) && price >= 0 ? price : null;
}

// Return the readable name of a goal: the known label, otherwise the code made readable, otherwise an empty text.
export function goalLabel(value) {
  const known = GOALS.find((goal) => goal.value === value);
  return known ? known.label : toReadable(value);
}

// Convert one specialist of the backend into the model of the cards and the profile page; null when the specialist has no identifier.
export function buildNutritionist(raw) {
  if (!isPlainObject(raw) || !hasId(raw.id)) return null;
  return {
    id: raw.id,
    name: toText(raw.user?.full_name) || FALLBACK_NAME,
    title: toText(raw.title),
    credentials: toText(raw.credentials),
    bio: toText(raw.bio),
    photo: toImageUrl(raw.photo_url),
    verified: raw.is_verified === true,
    accepting: raw.is_accepting_clients === true,
    specialties: Array.isArray(raw.specialties)
      ? raw.specialties.map(toText).filter(Boolean)
      : [],
    rating: toNumber(raw.rating),
    reviews: toNumber(raw.total_reviews),
    clients: toNumber(raw.total_clients),
    years: toNumber(raw.years_experience),
    rate: toNumber(raw.hourly_rate),
    featured: raw.is_featured === true,
  };
}

// Convert the specialist list of the backend: unreadable specialists are dropped, featured ones come first and each group is sorted by name.
export function buildNutritionists(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map(buildNutritionist)
    .filter(Boolean)
    .sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name),
    );
}

// Convert the plan of the member into the model of the plan card; null when the plan has no identifier.
export function buildPlan(raw) {
  if (!isPlainObject(raw) || !hasId(raw.id)) return null;
  const goal = toText(raw.goal);
  return {
    id: raw.id,
    name: toText(raw.name) || FALLBACK_PLAN_NAME,
    goal,
    goalLabel: goalLabel(goal),
    status: toText(raw.status),
    calories: toNumber(raw.target_calories),
    protein: toNumber(raw.target_protein_g),
    carbs: toNumber(raw.target_carbs_g),
    fats: toNumber(raw.target_fats_g),
    waterMl: toNumber(raw.target_water_ml),
    cycleWeeks: toNumber(raw.cycle_weeks),
    notes: toText(raw.notes),
    reviewedAt: toText(raw.reviewed_at),
    nutritionistName: toText(raw.nutritionist_name),
    nutritionistId: hasId(raw.nutritionist_id) ? raw.nutritionist_id : null,
    nutritionistCredentials: toText(raw.nutritionist_credentials),
    nutritionistAvatar: toImageUrl(raw.nutritionist_avatar),
    // The price is a number of zero or more, or null when the backend sends none.
    price: toPrice(raw.price),
    // A plan that was requested but not paid yet waits for payment; the pay link opens the checkout for it.
    awaitingPayment: toText(raw.status) === PENDING_PAYMENT_STATUS,
    payPath:
      toText(raw.status) === PENDING_PAYMENT_STATUS
        ? buildCheckoutPath({ purpose: "nutrition_plan", id: raw.id })
        : "",
  };
}

// Convert the plan list of the backend: unreadable plans are dropped and the order of the backend (newest first) is kept; anything that is not a list gives an empty list.
export function buildPlans(list) {
  return Array.isArray(list) ? list.map(buildPlan).filter(Boolean) : [];
}

// Convert the daily summary into consumed amounts, targets and the number of logged meals; every number is 0 when it is missing.
export function buildSummary(raw) {
  const source = isPlainObject(raw) ? raw : {};
  // Read one block (consumed or targets) of the summary.
  const readBlock = (block) => {
    const values = isPlainObject(block) ? block : {};
    return {
      calories: toNumber(values.calories),
      protein: toNumber(values.protein_g),
      carbs: toNumber(values.carbs_g),
      fats: toNumber(values.fats_g),
      water: toNumber(values.water_ml),
    };
  };
  return {
    consumed: readBlock(source.consumed),
    targets: readBlock(source.targets),
    mealsLogged: toNumber(source.meals_logged),
  };
}

// Convert one logged meal; null when the meal has no identifier. The current moment can be passed in to measure the age of the meal.
export function buildMeal(raw, now = new Date()) {
  if (!isPlainObject(raw) || !hasId(raw.id)) return null;
  const type = toText(raw.meal_type);
  // Whole minutes since the meal was logged; an unreadable time gives 0 and a time in the future never gives a negative number.
  const loggedTime = toTime(raw.logged_at);
  const minutesAgo = Number.isFinite(loggedTime)
    ? Math.max(0, Math.floor((now.getTime() - loggedTime) / MINUTE_MS))
    : 0;
  return {
    id: raw.id,
    type,
    label: toText(raw.meal_label) || toReadable(type),
    name: toText(raw.description),
    calories: toNumber(raw.calories),
    protein: toNumber(raw.protein_g),
    carbs: toNumber(raw.carbs_g),
    fats: toNumber(raw.fats_g),
    loggedAt: toText(raw.logged_at),
    minutesAgo,
  };
}

// Convert the meal list of the backend: unreadable meals are dropped and the oldest meal comes first.
export function buildMeals(list, now = new Date()) {
  if (!Array.isArray(list)) return [];
  // Meals without a readable time keep their place at the start of the list.
  const timeOf = (meal) =>
    Number.isFinite(toTime(meal.loggedAt)) ? toTime(meal.loggedAt) : 0;
  return list
    .map((raw) => buildMeal(raw, now))
    .filter(Boolean)
    .sort((a, b) => timeOf(a) - timeOf(b));
}

// Convert the water answer of the backend into the total of the day in millilitres.
export function buildWater(raw) {
  return { amountMl: toNumber(isPlainObject(raw) ? raw.amount_ml : undefined) };
}

// Calories of a meal calculated from its macros: 4 per gram of protein and carbs, 9 per gram of fat; the result is a whole number.
export function calculateKcal(macros) {
  const { protein, carbs, fats } = isPlainObject(macros) ? macros : {};
  return Math.round(
    toNumber(protein) * 4 + toNumber(carbs) * 4 + toNumber(fats) * 9,
  );
}

// Format a date-time as "26 Oct 2026" on the calendar of the gym; an unreadable value gives an empty text.
export function formatReviewDate(iso) {
  const time = toTime(iso);
  if (!Number.isFinite(time)) return "";
  const parts = Object.fromEntries(
    reviewDateFormatter
      .formatToParts(new Date(time))
      .map((part) => [part.type, part.value]),
  );
  return `${parts.day} ${parts.month} ${parts.year}`;
}
