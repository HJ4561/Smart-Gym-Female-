// Import the number converter shared by the data builders.
import { toNumber } from './buildDashboardModel';

// Placeholder shown wherever a value is not available.
const MISSING = '--';

// Format a calendar date without a time (for example "2027-04-10") as "10 Apr 2027".
// The date is read as text and never shifted by a time zone; a missing or unreadable value gives the placeholder.
export function formatCalendarDate(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(typeof isoDate === 'string' ? isoDate : '');
  if (!match) return MISSING;
  const [, year, month, day] = match;
  // Build the date in UTC and print it in UTC, so the printed day always equals the stored day.
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (Number.isNaN(date.getTime())) return MISSING;
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

// Describe the time that is left on a membership, for example "2 mo 5 d", "12 d" or "Expired".
// "timeRemaining" is the object of the backend (months, days, expired) and "status" is the membership status.
export function formatTimeRemaining(timeRemaining, status) {
  // An ended membership has no time left, whatever the numbers say.
  if (timeRemaining?.expired === true || status === 'expired') return 'Expired';
  // Without an object or without a membership there is nothing to describe.
  if (!timeRemaining || typeof timeRemaining !== 'object' || status === 'none') return MISSING;
  const months = toNumber(timeRemaining.months);
  const days = toNumber(timeRemaining.days);
  if (months > 0) return `${months} mo ${days} d`;
  return `${days} d`;
}
