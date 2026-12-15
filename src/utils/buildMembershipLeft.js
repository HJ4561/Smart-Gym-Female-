// Import the shared number converter.
import { toNumber } from "./buildDashboardModel";

// Length of one day in milliseconds.
const MS_PER_DAY = 86400000;

// Tell whether a value is a plain object.
const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

// Read a YYYY-MM-DD text as a local calendar date at noon, so the day never shifts across a time zone boundary; unreadable input gives null.
function readCalendarDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(
    typeof value === "string" ? value.trim() : "",
  );
  if (!match) return null;
  const [year, month, day] = [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
  ];
  const date = new Date(year, month - 1, day, 12);
  // Reject dates that do not exist, such as February 31, which the date object would silently move to March.
  const isReal =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
  return isReal ? date : null;
}

// Count the whole months and the remaining days between today and the expiry date.
function measureRemaining(today, expiry) {
  let months =
    (expiry.getFullYear() - today.getFullYear()) * 12 +
    (expiry.getMonth() - today.getMonth());
  let anchor = new Date(
    today.getFullYear(),
    today.getMonth() + months,
    today.getDate(),
    12,
  );
  // When the anchor passes the expiry date the last month is not complete yet.
  if (anchor > expiry) {
    months -= 1;
    anchor = new Date(
      today.getFullYear(),
      today.getMonth() + months,
      today.getDate(),
      12,
    );
  }
  return { months, days: Math.round((expiry - anchor) / MS_PER_DAY) };
}

// Work out how much of the membership is left: { months, days, expired }, or null when nothing can be read.
// The backend answer is used when it is present; otherwise the value is calculated from the expiry date.
export function buildMembershipLeft(membership, now = new Date()) {
  if (!isPlainObject(membership)) return null;

  const remaining = membership.time_remaining;
  if (isPlainObject(remaining)) {
    const months = toNumber(remaining.months, null);
    const days = toNumber(remaining.days, null);
    if (months !== null && days !== null && months >= 0 && days >= 0) {
      return { months, days, expired: remaining.expired === true };
    }
  }

  const expiry = readCalendarDate(membership.expiry_date);
  if (!expiry) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (expiry < today) return { months: 0, days: 0, expired: true };
  return { ...measureRemaining(today, expiry), expired: false };
}
