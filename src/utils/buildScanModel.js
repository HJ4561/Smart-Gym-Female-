// Import the number readers and the texts.
import { toNumber } from './buildDashboardModel';
import { parseDecimal } from './parseFormNumber';
import { adminNutritionText } from '../data/admin/nutrition';

// Names of the backend fields that belong to the form fields, so the messages of the backend show under the right control.
export const SCAN_FIELD_KEYS = {
  weight: 'weight_kg',
  bodyFat: 'body_fat_percent',
  leanMass: 'lean_mass_kg',
  fatMass: 'fat_mass_kg',
  visceralFat: 'visceral_fat_kg',
  notes: 'notes',
};

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

// Build the plain body scan of the screen from one backend scan; numbers are numbers or null, the date stays the calendar text of the backend.
export function buildScan(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    id: source.id ?? null,
    date: typeof source.scan_date === 'string' ? source.scan_date.trim() : '',
    weightKg: toNumber(source.weight_kg, null),
    bodyFatPercent: toNumber(source.body_fat_percent, null),
    leanMassKg: toNumber(source.lean_mass_kg, null),
    fatMassKg: toNumber(source.fat_mass_kg, null),
    visceralFatKg: toNumber(source.visceral_fat_kg, null),
    notes: typeof source.notes === 'string' ? source.notes.trim() : '',
  };
}

// Sort scans by date, newest first; scans without a date go last. The calendar texts compare correctly as plain text.
export function sortScans(list) {
  return [...list].sort((a, b) => {
    if (a.date === b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return a.date < b.date ? 1 : -1;
  });
}

// The empty draft of the scan form.
export function buildScanDraft() {
  return { weight: '', bodyFat: '', leanMass: '', fatMass: '', visceralFat: '', notes: '' };
}

// Check the draft of the scan form; the result is { error: { field: text } } or { values } with numbers as numbers (null when a number is left empty).
export function parseScanDraft(draft) {
  const { limits, errors: texts } = adminNutritionText.inbody.form;
  const errors = {};

  // The weight is the only required value.
  let weight = null;
  if (draft.weight.trim() === '') errors.weight = texts.weightRequired;
  else {
    weight = parseDecimal(draft.weight);
    if (weight === null || weight < limits.minWeight || weight > limits.maxWeight) errors.weight = texts.weightInvalid;
  }

  // The other measurements are optional numbers with at most two decimals within their limits.
  const readOptional = (text, max, errorText, field) => {
    if (text.trim() === '') return null;
    const value = parseDecimal(text);
    if (value === null || value > max) {
      errors[field] = errorText;
      return null;
    }
    return value;
  };
  const bodyFat = readOptional(draft.bodyFat, limits.maxBodyFat, texts.bodyFatInvalid, 'bodyFat');
  const leanMass = readOptional(draft.leanMass, limits.maxLean, texts.leanInvalid, 'leanMass');
  const fatMass = readOptional(draft.fatMass, limits.maxFat, texts.fatInvalid, 'fatMass');
  const visceralFat = readOptional(draft.visceralFat, limits.maxVisceral, texts.visceralInvalid, 'visceralFat');

  const notes = draft.notes.trim();
  if (notes.length > limits.notes) errors.notes = texts.notesLong;

  if (Object.keys(errors).length) return { error: errors };
  return { values: { weight, bodyFat, leanMass, fatMass, visceralFat, notes } };
}

// Build the backend body of a new scan from validated values; only the filled fields are sent and the date is set by the backend.
export function buildScanBody(values) {
  const body = { weight_kg: values.weight };
  if (values.bodyFat !== null) body.body_fat_percent = values.bodyFat;
  if (values.leanMass !== null) body.lean_mass_kg = values.leanMass;
  if (values.fatMass !== null) body.fat_mass_kg = values.fatMass;
  if (values.visceralFat !== null) body.visceral_fat_kg = values.visceralFat;
  if (values.notes) body.notes = values.notes;
  return body;
}

// Short month names used to write a calendar date without any time zone conversion.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Write a calendar date such as "2026-10-22" as "22 Oct 2026" by reading its parts as plain text, so no time zone can shift the day.
// A text that is not a calendar date is returned as it is.
export function formatScanDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(typeof text === 'string' ? text : '');
  if (!match) return typeof text === 'string' ? text : '';
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${Number(match[3])} ${month} ${match[1]}` : text;
}
