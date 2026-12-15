// Import the number converter shared by the data builders.
import { toNumber } from './buildDashboardModel';

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Read a text field; anything that is not text becomes an empty text.
const asText = (value) => (typeof value === 'string' ? value.trim() : '');

// Build one plan of the catalog from the answer of the backend; hidden plans are included.
export function buildAdminPlan(raw) {
  const source = isObject(raw) ? raw : {};
  const code = asText(source.name);
  const limit = source.session_limit_minutes;
  return {
    id: source.id ?? '',
    code,
    name: asText(source.display_name) || code,
    description: asText(source.description),
    monthly: toNumber(source.price_monthly),
    yearly: toNumber(source.price_annual),
    features: Array.isArray(source.features) ? source.features.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim()) : [],
    videoAccess: asText(source.video_access) || 'basic',
    sessionLimitMinutes: limit === null || limit === undefined || limit === '' ? null : toNumber(limit, 0) || null,
    visible: source.is_active !== false,
    signups: toNumber(source.registrations),
  };
}

// Format a price as text with two decimals, the way the backend expects it ("29" becomes "29.00").
const toPriceText = (value) => Number(value).toFixed(2);

// Build the request body of a plan from a set of form values.
// A create request ("includeCode") carries the code and leaves out empty optional values; an edit request carries only the values that were given.
export function buildAdminPlanBody(values, { includeCode = false } = {}) {
  const body = {};
  if (includeCode) body.name = values.code;
  if (values.displayName !== undefined) body.display_name = values.displayName;
  if (values.description !== undefined && !(includeCode && values.description === '')) body.description = values.description;
  if (values.monthly !== undefined) body.price_monthly = toPriceText(values.monthly);
  if (values.yearly !== undefined) body.price_annual = toPriceText(values.yearly);
  if (values.features !== undefined) body.features = values.features;
  if (values.sessionLimitMinutes !== undefined && !(includeCode && values.sessionLimitMinutes === null)) body.session_limit_minutes = values.sessionLimitMinutes;
  if (values.videoAccess !== undefined) body.video_access = values.videoAccess;
  if (values.visible !== undefined) body.is_active = values.visible;
  return body;
}

// Compare the saved plan with the values of the edit form and return only the values that changed.
export function getPlanChanges(plan, values) {
  const changes = {};
  if (values.displayName !== plan.name) changes.displayName = values.displayName;
  if (values.description !== plan.description) changes.description = values.description;
  if (values.monthly !== plan.monthly) changes.monthly = values.monthly;
  if (values.yearly !== plan.yearly) changes.yearly = values.yearly;
  if (values.sessionLimitMinutes !== plan.sessionLimitMinutes) changes.sessionLimitMinutes = values.sessionLimitMinutes;
  if (values.videoAccess !== undefined && values.videoAccess !== plan.videoAccess) changes.videoAccess = values.videoAccess;
  if (values.features.length !== plan.features.length || values.features.some((feature, index) => feature !== plan.features[index])) changes.features = values.features;
  return changes;
}
