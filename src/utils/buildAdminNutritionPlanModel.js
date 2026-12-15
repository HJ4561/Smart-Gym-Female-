// Import the number readers and the helpers that the model shares with the other screens.
import { toNumber } from './buildDashboardModel';
import { parseDecimal, parseWhole } from './parseFormNumber';
import { humanizeCode } from './humanizeCode';
import { adminNutritionText } from '../data/admin/nutrition';

// Names of the backend fields that belong to the editor fields, so the messages of the backend show under the right control.
export const PLAN_FIELD_KEYS = {
  goal: 'goal',
  status: 'status',
  calories: 'target_calories',
  protein: 'target_protein_g',
  carbs: 'target_carbs_g',
  fats: 'target_fats_g',
  water: 'target_water_ml',
  cycle: 'cycle_weeks',
  notes: 'notes',
  member: 'member_id',
  nutritionist: 'nutritionist_id',
  name: 'name',
};

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Tell whether a status text means that the plan waits for payment: it mentions both "pending" and "payment".
function isAwaitingPayment(status) {
  const text = toText(status).toLowerCase();
  return text.includes('pending') && text.includes('payment');
}

// Build the plain nutrition plan of the screen from one backend plan; it never throws for missing or wrongly typed fields.
export function buildAdminNutritionPlan(raw) {
  const source = isObject(raw) ? raw : {};
  const goal = toText(source.goal);
  return {
    id: source.id ?? null,
    memberId: source.member_id ?? null,
    memberName: toText(source.member) || toText(source.member_email),
    memberEmail: toText(source.member_email),
    nutritionistId: source.nutritionist_id ?? null,
    nutritionistName: toText(source.nutritionist),
    name: toText(source.name),
    goal,
    goalLabel: toText(source.goal_label) || humanizeCode(goal),
    status: toText(source.status),
    calories: toNumber(source.target_calories, null),
    protein: toNumber(source.target_protein_g, null),
    carbs: toNumber(source.target_carbs_g, null),
    // The fat target is sent as target_fats_g, and also as target_fat_g by some answers.
    fats: toNumber(source.target_fats_g, null) ?? toNumber(source.target_fat_g, null),
    waterMl: toNumber(source.target_water_ml, null),
    cycleWeeks: toNumber(source.cycle_weeks, null),
    notes: typeof source.notes === 'string' ? source.notes.trim() : '',
    reviewedAt: toText(source.reviewed_at) || null,
    // Moment at which the member requested the plan.
    requestedAt: toText(source.created_at) || null,
    // Price of the plan (zero when missing) and whether the plan waits for the member to pay.
    price: Math.max(0, toNumber(source.price, 0)),
    awaitingPayment: isAwaitingPayment(source.status),
  };
}

// Pick the tone of the status pill: active is positive, a status that mentions a review or waits for payment needs attention and everything else is neutral.
export function getPlanTone(status) {
  const text = toText(status).toLowerCase();
  if (text === 'active') return 'success';
  if (text.includes('review') || isAwaitingPayment(status)) return 'warning';
  return 'neutral';
}

// Turn a number into the text of an editor field; a missing number gives an empty text.
const toDraftText = (value) => (value === null || value === undefined ? '' : String(value));

// Turn a plan into the text draft that fills the editor fields.
export function buildPlanDraft(plan) {
  return {
    goal: plan.goal,
    status: plan.status,
    calories: toDraftText(plan.calories),
    protein: toDraftText(plan.protein),
    carbs: toDraftText(plan.carbs),
    fats: toDraftText(plan.fats),
    water: toDraftText(plan.waterMl),
    cycle: toDraftText(plan.cycleWeeks),
    notes: plan.notes,
  };
}

// Check the draft of the plan editor; the result is { error: { field: text } } or { values } with numbers as numbers (null when a number is left empty).
export function parsePlanDraft(draft) {
  const { limits, errors: texts } = adminNutritionText.editor;
  const errors = {};

  // The calories are required: a whole number within the limits.
  const calories = parseWhole(draft.calories);
  if (calories === null || calories < limits.minCalories || calories > limits.maxCalories) errors.calories = texts.caloriesInvalid;

  // The macros are numbers with at most one decimal; an empty macro stays empty.
  const readGrams = (text, errorText, field) => {
    if (text.trim() === '') return null;
    const value = parseDecimal(text, { maxDecimals: 1 });
    if (value === null || value > limits.maxGrams) {
      errors[field] = errorText;
      return null;
    }
    return value;
  };
  const protein = readGrams(draft.protein, texts.proteinInvalid, 'protein');
  const carbs = readGrams(draft.carbs, texts.carbsInvalid, 'carbs');
  const fats = readGrams(draft.fats, texts.fatsInvalid, 'fats');

  // The water is optional: a whole number of millilitres within the limits.
  let waterMl = null;
  if (draft.water.trim() !== '') {
    waterMl = parseWhole(draft.water);
    if (waterMl === null || waterMl > limits.maxWater) errors.water = texts.waterInvalid;
  }

  // The cycle is optional: a whole number of weeks within the limits.
  let cycleWeeks = null;
  if (draft.cycle.trim() !== '') {
    cycleWeeks = parseWhole(draft.cycle);
    if (cycleWeeks === null || cycleWeeks < limits.minCycle || cycleWeeks > limits.maxCycle) errors.cycle = texts.cycleInvalid;
  }

  const notes = draft.notes.trim();
  if (notes.length > limits.notes) errors.notes = texts.notesLong;

  if (Object.keys(errors).length) return { error: errors };
  return { values: { goal: toText(draft.goal), status: toText(draft.status), calories, protein, carbs, fats, waterMl, cycleWeeks, notes } };
}

// Build the backend body of a plan from validated values: only the fields that changed, with grams as numbers.
// An emptied number is not sent, because the backend gives no way to clear it.
export function buildPlanBody(values, original) {
  const changes = {};
  // A goal or a status is sent only when one is chosen and differs from the saved one.
  if (values.goal && values.goal !== original.goal) changes.goal = values.goal;
  if (values.status && values.status !== original.status) changes.status = values.status;
  if (values.calories !== original.calories) changes.target_calories = values.calories;
  if (values.protein !== null && values.protein !== original.protein) changes.target_protein_g = values.protein;
  if (values.carbs !== null && values.carbs !== original.carbs) changes.target_carbs_g = values.carbs;
  if (values.fats !== null && values.fats !== original.fats) changes.target_fats_g = values.fats;
  if (values.waterMl !== null && values.waterMl !== original.waterMl) changes.target_water_ml = values.waterMl;
  if (values.cycleWeeks !== null && values.cycleWeeks !== original.cycleWeeks) changes.cycle_weeks = values.cycleWeeks;
  if (values.notes !== original.notes) changes.notes = values.notes;
  return changes;
}

// Empty text draft of the form that creates a plan.
export function buildPlanCreateDraft() {
  return { memberId: null, nutritionistId: '', name: '', goal: '', calories: '', protein: '', carbs: '', fats: '', water: '', cycle: '', notes: '' };
}

// Check the draft of the creation form; the member and the nutritionist are required and every number that is filled must stay within its limits.
// The result is { error: { field: text } } or { values } with numbers as numbers (null when a number is left empty).
export function parsePlanCreateDraft(draft) {
  const { limits, errors: texts } = adminNutritionText.editor;
  const { limits: createLimits, errors: createTexts } = adminNutritionText.create;
  const errors = {};
  if (draft.memberId === null || draft.memberId === undefined) errors.member = createTexts.memberRequired;
  if (draft.nutritionistId === '' || draft.nutritionistId === null) errors.nutritionist = createTexts.nutritionistRequired;
  const name = draft.name.trim();
  if (name.length > createLimits.name) errors.name = createTexts.nameLong;

  // Calories, water and cycle are optional whole numbers within the limits of the editor.
  const readWhole = (text, field, min, max, message) => {
    if (text.trim() === '') return null;
    const value = parseWhole(text);
    if (value === null || value < min || value > max) {
      errors[field] = message;
      return null;
    }
    return value;
  };
  const calories = readWhole(draft.calories, 'calories', limits.minCalories, limits.maxCalories, texts.caloriesInvalid);
  const waterMl = readWhole(draft.water, 'water', 0, limits.maxWater, texts.waterInvalid);
  const cycleWeeks = readWhole(draft.cycle, 'cycle', limits.minCycle, limits.maxCycle, texts.cycleInvalid);
  // The macros are numbers with at most one decimal.
  const readGrams = (text, field, message) => {
    if (text.trim() === '') return null;
    const value = parseDecimal(text, { maxDecimals: 1 });
    if (value === null || value > limits.maxGrams) {
      errors[field] = message;
      return null;
    }
    return value;
  };
  const protein = readGrams(draft.protein, 'protein', texts.proteinInvalid);
  const carbs = readGrams(draft.carbs, 'carbs', texts.carbsInvalid);
  const fats = readGrams(draft.fats, 'fats', texts.fatsInvalid);
  const notes = draft.notes.trim();
  if (notes.length > limits.notes) errors.notes = texts.notesLong;

  if (Object.keys(errors).length) return { error: errors };
  return { values: { memberId: draft.memberId, nutritionistId: Number(draft.nutritionistId), name, goal: toText(draft.goal), calories, protein, carbs, fats, waterMl, cycleWeeks, notes } };
}

// Build the backend body of a new plan from validated values; values that were left empty are not sent so the backend applies its defaults.
export function buildPlanCreateBody(values) {
  const body = { member_id: values.memberId, nutritionist_id: values.nutritionistId };
  if (values.name) body.name = values.name;
  if (values.goal) body.goal = values.goal;
  if (values.calories !== null) body.target_calories = values.calories;
  if (values.protein !== null) body.target_protein_g = values.protein;
  if (values.carbs !== null) body.target_carbs_g = values.carbs;
  if (values.fats !== null) body.target_fats_g = values.fats;
  if (values.waterMl !== null) body.target_water_ml = values.waterMl;
  if (values.cycleWeeks !== null) body.cycle_weeks = values.cycleWeeks;
  if (values.notes) body.notes = values.notes;
  return body;
}
