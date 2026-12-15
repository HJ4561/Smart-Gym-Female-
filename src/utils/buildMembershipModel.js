// Import the shared number reader.
import { toNumber } from "./buildDashboardModel";
// Import the display price rule shared with the public signup.
import { getPlanPrice } from "./planPricing";
// Import the gym calendar day.
import { getGymDateText } from "./formatSessionTime";
// Import the code formatter used for the status label.
import { humanizeCode } from "./humanizeCode";
// Import the texts that describe the days left.
import { membershipText } from "../data/member/membership";

// Number of milliseconds in one calendar day, used with UTC midnights so daylight saving never changes a count.
const DAY_MS = 86400000;
// Statuses of the backend that are known to the page.
const STATUS_ACTIVE = "active";
const STATUS_EXPIRING = "expiring";
const STATUS_EXPIRED = "expired";
const STATUS_FROZEN = "frozen";
// Status used when the backend sends none.
const STATUS_UNKNOWN = "unknown";
// Days left at or below which an active plan is shown as a warning.
const WARNING_DAYS = 7;

// Read the words that describe the days left.
const { daysLeft: daysLeftText } = membershipText.current;

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Read a calendar date (YYYY-MM-DD) of the backend and return it unchanged, or an empty text when it is missing or not a real date.
// A date-time text keeps only its date part, so the calendar day is never shifted by a time zone.
export function readCalendarDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/.exec(toText(value));
  if (!match) return "";
  const [, year, month, day] = match;
  // Check that the date exists, so a value such as 2026-02-31 is not accepted.
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  const real =
    date.getUTCFullYear() === Number(year) &&
    date.getUTCMonth() === Number(month) - 1 &&
    date.getUTCDate() === Number(day);
  return real ? `${year}-${month}-${day}` : "";
}

// Count the whole calendar days from today on the gym clock to a calendar date; the result is negative for a date in the past.
function countDaysUntil(dateText, now) {
  const [year, month, day] = dateText.split("-").map(Number);
  const [todayYear, todayMonth, todayDay] = getGymDateText(now)
    .split("-")
    .map(Number);
  return Math.round(
    (Date.UTC(year, month - 1, day) -
      Date.UTC(todayYear, todayMonth - 1, todayDay)) /
      DAY_MS,
  );
}

// Read the visit length limit of a plan in minutes; a missing or unreadable value means no limit, which is null.
function readSessionLimit(value) {
  if (value === null || value === undefined) return null;
  const minutes = toNumber(value, Number.NaN);
  return Number.isFinite(minutes) ? minutes : null;
}

// Read a plan identifier: a finite number or a non-empty text is kept, anything else gives null.
function readPlanId(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  return toText(value) || null;
}

// Pick the pill tone of a membership from its status, its frozen flag and the days left.
function pickTone(status, frozen, daysLeft) {
  // An expired plan is urgent whatever the date says.
  if (status === STATUS_EXPIRED) return "danger";
  // A frozen plan is quiet; the dates of a frozen plan are decided by the backend.
  if (frozen) return "neutral";
  // A date in the past is urgent.
  if (daysLeft !== null && daysLeft < 0) return "danger";
  // A plan that is about to end needs attention.
  if (
    status === STATUS_EXPIRING ||
    (daysLeft !== null && daysLeft <= WARNING_DAYS)
  )
    return "warning";
  if (status === STATUS_ACTIVE) return "success";
  // Any other status stays neutral.
  return "neutral";
}

// Read the time left of the backend (months, days and the expired flag); an answer without that object gives null.
function readTimeRemaining(raw) {
  if (!isPlainObject(raw)) return null;
  return {
    months: Math.max(0, toNumber(raw.months)),
    days: Math.max(0, toNumber(raw.days)),
    expired: raw.expired === true,
  };
}

// Build the membership of the member for the page from the answer of GET /members/membership/.
// "now" is a parameter so a test can fix the moment; days are counted on the gym clock, never on the clock of the device.
export function buildMembership(raw, now = new Date()) {
  // Work with empty objects when the answer or its plan is missing, so no field read can throw.
  const source = isPlainObject(raw) ? raw : {};
  const plan = isPlainObject(source.plan) ? source.plan : {};
  // The status is the text of the backend, or "unknown" when there is none.
  const status = toText(source.status) || STATUS_UNKNOWN;
  const frozen = source.is_frozen === true || status === STATUS_FROZEN;
  const expiryDate = readCalendarDate(source.expiry_date);
  const daysLeft = expiryDate ? countDaysUntil(expiryDate, now) : null;
  return {
    planId: readPlanId(plan.id),
    planName: toText(plan.display_name) || toText(plan.name),
    description: toText(plan.description),
    // Only the non-empty texts of the feature list are kept.
    features: Array.isArray(plan.features)
      ? plan.features.map(toText).filter(Boolean)
      : [],
    sessionLimitMinutes: readSessionLimit(plan.session_limit_minutes),
    status,
    statusLabel: humanizeCode(status),
    tone: pickTone(status, frozen, daysLeft),
    startDate: readCalendarDate(source.start_date),
    expiryDate,
    daysLeft,
    timeRemaining: readTimeRemaining(source.time_remaining),
    frozen,
    frozenUntil: readCalendarDate(source.frozen_until),
    passId: toText(source.pass_id),
  };
}

// Describe the days left in words: "12 days left", "Ends today", "Ended 3 days ago"; an unknown count gives an empty text.
export function describeDaysLeft(daysLeft) {
  if (typeof daysLeft !== "number" || !Number.isFinite(daysLeft)) return "";
  if (daysLeft === 0) return daysLeftText.today;
  if (daysLeft === 1) return daysLeftText.one;
  if (daysLeft > 1) return daysLeftText.many(daysLeft);
  if (daysLeft === -1) return daysLeftText.endedOne;
  return daysLeftText.endedMany(Math.abs(daysLeft));
}

// Build one plan of the renewal card from a plan of the backend; the result is null when the plan has no readable identifier.
// A plan counts as priced only when its monthly price is a number above zero.
export function buildRenewalPlan(raw) {
  if (!isPlainObject(raw)) return null;
  const id = readPlanId(raw.id);
  if (id === null) return null;
  const monthly = toNumber(raw.price_monthly, Number.NaN);
  const annual = toNumber(raw.price_annual, Number.NaN);
  const priced = Number.isFinite(monthly) && monthly > 0;
  return {
    id,
    name: toText(raw.display_name) || toText(raw.name),
    // Only the non-empty texts of the feature list are kept.
    features: Array.isArray(raw.features)
      ? raw.features.map(toText).filter(Boolean)
      : [],
    monthlyPrice: priced ? monthly : null,
    annualPrice: Number.isFinite(annual) && annual > 0 ? annual : null,
    priced,
  };
}

// Build the list of plans of the renewal card: plans without a readable identifier are dropped and the order of the backend is kept.
export function buildRenewalPlans(list) {
  if (!Array.isArray(list)) return [];
  return list.map(buildRenewalPlan).filter(Boolean);
}

// Estimate the price of a renewal for DISPLAY ONLY; the backend always decides the amount that is charged.
// The rule is the one of the public signup: below 12 months the monthly price times the months, from 12 months the annual price spread over the months.
// The result is null when the price needed for the estimate is not known, so "NaN" can never be shown.
export function getRenewalEstimate(plan, months) {
  if (!plan || !plan.priced) return null;
  // From 12 months on the annual rate is used, so it must be known.
  if (months >= 12 && plan.annualPrice === null) return null;
  const estimate = getPlanPrice(
    { price_monthly: plan.monthlyPrice, price_annual: plan.annualPrice },
    months,
  );
  // Round to whole halalas so floating point noise never reaches the screen.
  return Number.isFinite(estimate) ? Math.round(estimate * 100) / 100 : null;
}
