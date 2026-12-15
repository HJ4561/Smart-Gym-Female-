// Import the shared number reader and the date reader.
import { toNumber } from './buildDashboardModel';
import { readCalendarDate } from './buildMembershipModel';
// Import the texts that explain why an add-on cannot be bought.
import { membershipText } from '../data/member/membership';

// Read the texts of the add-on card once.
const { fallbackName, noMonthsReason, unavailableReason } = membershipText.addons;

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Read an identifier: a finite number or a non-empty text is kept as it is, anything else gives null.
function toId(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  return toText(value) || null;
}

// Build one facility add-on from the answer of the backend; the result is null when the item has no identifier.
// canBuy is true only when the item is not owned, the membership has at least one month left and the add-on price is above zero.
export function buildFacilityAddon(raw) {
  if (!isPlainObject(raw)) return null;
  const id = toId(raw.id);
  if (id === null) return null;
  const owned = raw.owned === true;
  // Months are whole numbers; a missing or wrongly typed value means no months.
  const monthsRemaining = Math.max(0, Math.floor(toNumber(raw.months_remaining)));
  const addonPrice = toNumber(raw.addon_price);
  return {
    id,
    name: toText(raw.name) || fallbackName,
    imageUrl: toText(raw.image_url),
    monthlyPrice: toNumber(raw.monthly_price),
    owned,
    // The date until an owned add-on is valid is a calendar date and is never shifted by a time zone.
    expiresOn: readCalendarDate(raw.expires_on),
    monthsRemaining,
    addonPrice,
    canBuy: !owned && monthsRemaining >= 1 && addonPrice > 0,
  };
}

// Build the whole list of add-ons: items without an identifier are dropped and the order of the backend is kept.
export function buildFacilityAddons(list) {
  if (!Array.isArray(list)) return [];
  return list.map(buildFacilityAddon).filter(Boolean);
}

// Explain in plain words why an add-on cannot be bought; an item that can be bought or is already owned needs no reason.
export function describeAddonReason(item) {
  if (!item || item.canBuy || item.owned) return '';
  // A membership without months left cannot carry an add-on.
  if (item.monthsRemaining < 1) return noMonthsReason;
  return unavailableReason;
}
