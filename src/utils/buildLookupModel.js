// Import the number converter and the gym clock helpers shared by the data builders.
import { toNumber } from './buildDashboardModel';
import { getGymDateText } from './formatSessionTime';

// Number of days before the end of a membership from which the desk warns that it is about to expire.
const EXPIRING_WITHIN_DAYS = 7;
// Milliseconds in one calendar day and number of days that count as one month in the time left.
const DAY_MS = 86400000;
const DAYS_PER_MONTH = 30;

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Read a text field; anything that is not text becomes an empty text.
const asText = (value) => (typeof value === 'string' ? value.trim() : '');
// Read a number; a missing or unreadable value gives null.
const asNumber = (value) => (value === null || value === undefined || value === '' ? null : Number.isFinite(toNumber(value, Number.NaN)) ? toNumber(value) : null);

// Read a list of facilities as plain names; items that are objects use their name or title.
function buildFacilityNames(list) {
  if (!Array.isArray(list)) return [];
  return list.map((item) => (typeof item === 'string' ? item.trim() : isObject(item) ? asText(item.name) || asText(item.title) : '')).filter(Boolean);
}

// Build one check-in of the desk; an answer without an identifier is null.
export function buildCheckIn(raw) {
  if (!isObject(raw) || raw.id === undefined || raw.id === null || raw.id === '') return null;
  return {
    id: raw.id,
    checkInTime: asText(raw.check_in_time) || null,
    checkOutTime: asText(raw.check_out_time) || null,
    durationMinutes: asNumber(raw.duration_minutes),
    sessionLimitMinutes: asNumber(raw.session_limit_minutes),
    expectedCheckoutTime: asText(raw.expected_checkout_time) || null,
    faceVerified: raw.face_verified === true,
  };
}

// Build the membership part of the lookup answer; a missing membership gives null.
function buildMembership(raw) {
  if (!isObject(raw)) return null;
  const plan = isObject(raw.plan) ? raw.plan : {};
  return {
    planName: asText(plan.display_name) || asText(plan.name),
    status: asText(raw.status),
    startDate: asText(raw.start_date) || null,
    expiryDate: asText(raw.expiry_date) || null,
    isFrozen: raw.is_frozen === true,
    frozenUntil: asText(raw.frozen_until) || null,
    passId: asText(raw.pass_id),
    autoRenew: raw.auto_renew === true,
    // True when the member has never been checked in and the desk must see the Iqama card and the face before the first entry.
    needsFirstVisitCheck: raw.needs_first_visit_check === true,
  };
}

// Build the model of a found member from the answer of the lookup endpoint; every field is read defensively.
export function buildLookup(raw) {
  const source = isObject(raw) ? raw : {};
  const member = isObject(source.member) ? source.member : {};
  const email = asText(member.email);
  return {
    member: {
      id: member.id ?? '',
      fullName: asText(member.full_name) || email,
      email,
      phone: asText(member.phone),
      photoUrl: asText(source.registration_photo_url) || asText(member.avatar_url),
    },
    membership: buildMembership(source.membership),
    isValid: source.is_valid === true,
    activeCheckIn: buildCheckIn(source.active_check_in),
    facilities: buildFacilityNames(source.facilities),
  };
}

// Count the calendar days from "today" to a date (YYYY-MM-DD); a past date gives a negative number and an unreadable one gives null.
export function getDaysUntil(dateText, today = getGymDateText()) {
  const parse = (text) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(typeof text === 'string' ? text : '');
    return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
  };
  const target = parse(dateText);
  const start = parse(today);
  return target === null || start === null ? null : Math.round((target - start) / DAY_MS);
}

// Build the time left of a membership in the shape that formatTimeRemaining reads; an unreadable date gives null.
export function getTimeRemaining(expiryDate, today = getGymDateText()) {
  const days = getDaysUntil(expiryDate, today);
  if (days === null) return null;
  if (days < 0) return { months: 0, days: 0, expired: true };
  return { months: Math.floor(days / DAYS_PER_MONTH), days: days % DAYS_PER_MONTH, expired: false };
}

// Decide how the access banner looks: "active", "expiring", "frozen", "expired", "invalid" or "none".
// Entry is granted exactly when the backend says the membership is valid; the dates only choose the wording.
export function getAccessState(model, today = getGymDateText()) {
  if (!model?.membership) return 'none';
  const { expiryDate, isFrozen } = model.membership;
  const daysLeft = getDaysUntil(expiryDate, today);
  if (model.isValid) return daysLeft !== null && daysLeft >= 0 && daysLeft <= EXPIRING_WITHIN_DAYS ? 'expiring' : 'active';
  if (isFrozen) return 'frozen';
  if (daysLeft !== null && daysLeft < 0) return 'expired';
  return 'invalid';
}
