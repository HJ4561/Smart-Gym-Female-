// Import the helper that turns a backend code into readable text and the moment formatter.
import { humanizeCode } from './humanizeCode';
import { formatMoment } from './formatMoment';

// Tell whether a value is a plain object.
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// Return the first value of a list of candidates that is a non-empty text.
const firstText = (...candidates) => candidates.find((value) => typeof value === 'string' && value !== '') ?? '';

// Build one entry of the log from the answer of the backend: who did what, where and when.
export function buildStaffActivityEntry(raw) {
  if (!isObject(raw)) return null;
  const actor = isObject(raw.actor) ? raw.actor : isObject(raw.user) ? raw.user : {};
  return {
    id: raw.id ?? `${raw.created_at}-${raw.path}`,
    moment: formatMoment(firstText(raw.created_at, raw.timestamp, raw.at, raw.when)),
    actorName: firstText(actor.name, raw.actor_name, raw.user_name, raw.actor),
    actorRole: firstText(actor.role, raw.actor_role, raw.role),
    action: firstText(raw.action_label, raw.label, raw.summary, raw.action, raw.description),
    method: firstText(raw.method).toUpperCase(),
    path: firstText(raw.path, raw.endpoint),
    area: firstText(raw.area_label, raw.area),
  };
}

// Build the options of a filter from a list of plain values or objects with a value and a label.
function buildOptions(list) {
  return (Array.isArray(list) ? list : [])
    .map((item) => {
      if (typeof item === 'string') return { value: item, label: item };
      if (!isObject(item)) return null;
      const value = item.value ?? item.id;
      if (value === undefined || value === null) return null;
      const label = firstText(item.label, item.name, String(value));
      return { value: String(value), label: item.count !== undefined ? `${label} · ${item.count}` : label };
    })
    .filter(Boolean);
}

// Build the answer of the log: the entries of the page, the paging numbers and the people and areas for the filters.
export function buildStaffActivity(raw) {
  const source = isObject(raw) ? raw : {};
  const items = (Array.isArray(source.results) ? source.results : []).map(buildStaffActivityEntry).filter(Boolean);
  return {
    items,
    count: Number.isFinite(source.count) ? source.count : items.length,
    page: Number.isFinite(source.page) ? source.page : 1,
    pages: Math.max(1, Number.isFinite(source.pages) ? source.pages : 1),
    people: buildOptions(source.people),
    areas: buildOptions(source.areas),
  };
}

// Make a role code readable for the log, for example "shop_manager" becomes "Shop manager".
export const describeRole = (role) => humanizeCode(role);
