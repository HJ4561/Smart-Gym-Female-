// Import the helpers that read and move calendar dates on the clock of the gym.
import { addDaysToDateText, getGymDateText } from './formatSessionTime';

// Number of dates offered for a single session when the dates are computed from the weekday of the class.
const DEFAULT_DATE_COUNT = 4;
// Number of days that are searched at most when the dates are computed, so a class without any matching day never loops for long.
const MAX_SEARCH_DAYS = 400;
// A calendar date written as year-month-day.
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Convert a value into trimmed lower case text; anything that is not a text becomes an empty string.
function toKey(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

// Tell whether a text is a real calendar date written as year-month-day; a day such as the thirty-first of February is refused.
export function isDateText(value) {
  const match = DATE_PATTERN.exec(typeof value === 'string' ? value : '');
  if (!match) return false;
  const [, year, month, day] = match.map(Number);
  const moment = new Date(Date.UTC(year, month - 1, day));
  return moment.getUTCFullYear() === year && moment.getUTCMonth() === month - 1 && moment.getUTCDate() === day;
}

// Read the calendar date at the start of a text such as a date or a date-time; anything else gives an empty text.
function readDateText(value) {
  const text = typeof value === 'string' ? value.trim().slice(0, 10) : '';
  return isDateText(text) ? text : '';
}

// Return the weekday of a calendar date with Monday as 0 and Sunday as 6; the date must be valid.
function weekdayOfDateText(dateText) {
  const [year, month, day] = dateText.split('-').map(Number);
  // The built-in weekday counts from Sunday as 0, so it is shifted to start the week on Monday.
  return (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
}

// Read a list of dates: a list of date texts or of objects that carry a date text; unreadable entries are dropped.
// The result holds every date once and is sorted from the earliest to the latest.
function readDateList(list) {
  if (!Array.isArray(list)) return [];
  const dates = list.map((entry) => readDateText(isPlainObject(entry) ? entry.date : entry)).filter(Boolean);
  return [...new Set(dates)].sort();
}

// Build the list of dates on which one session of a paid class can be booked.
// A non empty list of dates sent by the backend wins; otherwise the next dates are computed from the weekday of the class (Monday is 0),
// today on the clock of the gym and the first and last day of the class. A past date is never offered. The function never throws.
export function buildSessionDates({ sessionDates, weekday, startsOn, endsOn, today, count = DEFAULT_DATE_COUNT } = {}) {
  // The clock is passed in so tests need no real time; without a readable day the gym calendar is used.
  const todayText = isDateText(today) ? today : getGymDateText();
  const fromBackend = readDateList(sessionDates);
  if (fromBackend.length > 0) return fromBackend.filter((date) => date >= todayText);

  // The dates are computed only for a real weekday of the week.
  if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) return [];
  const limit = Number.isInteger(count) && count > 0 ? count : DEFAULT_DATE_COUNT;
  // The search starts today, or on the first day of the class when that day is later.
  const first = isDateText(startsOn) && startsOn > todayText ? startsOn : todayText;
  const last = isDateText(endsOn) ? endsOn : '';
  const dates = [];
  for (let offset = 0; offset < MAX_SEARCH_DAYS && dates.length < limit; offset += 1) {
    const day = addDaysToDateText(first, offset);
    // The class has finished after its last day.
    if (!day || (last && day > last)) break;
    if (weekdayOfDateText(day) === weekday) dates.push(day);
  }
  return dates;
}

// Tell whether a value says that the whole class is paid: the text "full", an object with a kind of "full", or a list that holds either of them.
function saysFull(value) {
  if (typeof value === 'string') return toKey(value) === 'full';
  if (Array.isArray(value)) return value.some(saysFull);
  if (isPlainObject(value)) return [value.kind, value.type, value.access, value.scope].some((field) => toKey(field) === 'full') || value.full === true;
  return false;
}

// Read the paid access of the member to a paid class into { kind, dates }.
// The kind is "full" for a whole class, "session" for the text "session" or a list of paid dates, and an empty text when the member has no access.
// The dates are the paid dates of a session access. The shape of the answer is not fixed, so every shape is read defensively and the function never throws.
export function describeAccess(raw) {
  if (saysFull(raw)) return { kind: 'full', dates: [] };
  if (typeof raw === 'string') return toKey(raw) === 'session' ? { kind: 'session', dates: [] } : { kind: '', dates: [] };
  // A list of dates is a session access.
  if (Array.isArray(raw)) {
    const dates = readDateList(raw);
    return dates.length > 0 ? { kind: 'session', dates } : { kind: '', dates: [] };
  }
  if (isPlainObject(raw)) {
    // An object may carry its dates under one of several names.
    const dates = readDateList(raw.dates ?? raw.session_dates ?? raw.sessions);
    if (dates.length > 0 || toKey(raw.kind) === 'session' || toKey(raw.type) === 'session') return { kind: 'session', dates };
  }
  return { kind: '', dates: [] };
}
