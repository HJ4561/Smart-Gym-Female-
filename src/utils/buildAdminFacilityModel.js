// Import the number reader shared by the models and the form number reader.
import { toNumber } from './buildDashboardModel';
import { parseDecimal, parseWhole } from './parseFormNumber';
import { adminFacilitiesText } from '../data/admin/facilities';

// Names of the backend fields that belong to the card controls, so the messages of the backend show under the right control.
export const FACILITY_FIELD_KEYS = { price: 'monthly_price', capacity: 'capacity', tone: 'status_tone', bookable: 'is_bookable', active: 'is_active' };

// Tones that the live status select knows; anything else is shown as open.
const TONES = ['ok', 'busy', 'closed'];

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');
// Read a count as a whole number of zero or more; a missing or unreadable value gives zero.
const toCount = (value) => Math.max(0, Math.trunc(toNumber(value)));

// Build the plain facility of the screen from one backend facility; it never throws for missing or wrongly typed fields.
export function buildAdminFacility(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const tone = toText(source.status_tone).toLowerCase();
  return {
    id: source.id ?? null,
    name: toText(source.name),
    category: toText(source.category),
    location: toText(source.location),
    statusText: toText(source.status_text),
    statusTone: TONES.includes(tone) ? tone : 'ok',
    imageUrl: toText(source.image_url),
    active: source.is_active !== false,
    price: toNumber(source.monthly_price),
    bookable: source.is_bookable === true,
    capacity: toCount(source.capacity),
    members: toCount(source.active_members),
  };
}

// Build the summary and the facilities of the board from the answer of the pricing endpoint.
export function buildFacilityBoard(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const summary = source.summary && typeof source.summary === 'object' ? source.summary : {};
  const results = Array.isArray(source.results) ? source.results : [];
  return {
    summary: {
      total: toCount(summary.total),
      onWebsite: toCount(summary.on_website),
      bookable: toCount(summary.bookable),
      membersWithAddons: toCount(summary.members_with_addons),
      addonRevenue: toNumber(summary.addon_revenue_30d),
    },
    facilities: results.map(buildAdminFacility),
  };
}

// Turn a facility into the text draft that fills the controls of its card.
export function buildFacilityDraft(facility) {
  return { price: facility.price.toFixed(2), capacity: String(facility.capacity), tone: facility.statusTone, bookable: facility.bookable, active: facility.active };
}

// Check the draft of a facility card; the result is { error: { field: text } } or { values } with the numbers as numbers.
// A facility can only be bookable with a price above zero.
export function parseFacilityDraft(draft) {
  const { errors: texts, card } = adminFacilitiesText;
  const errors = {};
  const price = parseDecimal(draft.price);
  if (price === null || price > card.maxPrice) errors.price = texts.priceInvalid;
  const capacity = parseWhole(draft.capacity);
  if (capacity === null) errors.capacity = texts.capacityInvalid;
  if (draft.bookable && !errors.price && price <= 0) errors.price = texts.bookablePrice;
  if (Object.keys(errors).length) return { error: errors };
  return { values: { price, capacity, tone: draft.tone, bookable: Boolean(draft.bookable), active: Boolean(draft.active) } };
}

// Build the backend body of a facility from validated values: only the fields that changed are included and the price is sent as text with two decimals.
export function buildFacilityBody(values, original) {
  const changes = {};
  if (values.price !== original.price) changes.monthly_price = values.price.toFixed(2);
  if (values.bookable !== original.bookable) changes.is_bookable = values.bookable;
  if (values.capacity !== original.capacity) changes.capacity = values.capacity;
  if (values.active !== original.active) changes.is_active = values.active;
  if (values.tone !== original.statusTone) changes.status_tone = values.tone;
  return changes;
}
