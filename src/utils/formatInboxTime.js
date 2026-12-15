// Import the gym clock helpers: the calendar day and the clock time are always read on the time zone of the gym.
import { GYM_TIME_ZONE } from '../constants/gymTime';
import { formatGymClock, getGymDateText } from './formatSessionTime';
import { t as tr } from '../i18n/translate';

// Number of minutes in one hour and one day, and of milliseconds in one day.
const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 1440;
const DAY_MS = 86400000;
// Number of days after which a message is shown with its date instead of a count of days.
const DAYS_AS_COUNT = 7;

// Formatter of a date such as "12 Oct 2026" on the calendar of the gym.
const dateFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: GYM_TIME_ZONE, day: '2-digit', month: 'short', year: 'numeric' });

// Turn a date-time text into a Date, or return null when the value cannot be read.
function toDate(value) {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

// Count the calendar days on the gym clock between a moment and now; 0 is the same gym day and 1 is the day before.
function gymDaysBetween(moment, now) {
  return Math.round((Date.parse(getGymDateText(now)) - Date.parse(getGymDateText(moment))) / DAY_MS);
}

// Describe how long ago a message arrived in the short form of the message list, for example "8 mins ago", "Yesterday, 18:40" or "2 days ago".
// The second argument is the current moment; it stays a parameter so tests can fix it. An unreadable moment gives an empty text.
export function formatInboxAge(isoString, now = new Date()) {
  const moment = toDate(isoString);
  if (!moment) return '';
  const minutes = Math.max(0, Math.round((now - moment) / 60000));
  if (minutes < MINUTES_PER_HOUR) return tr(`${minutes} ${minutes === 1 ? 'min' : 'mins'} ago`);
  if (minutes < MINUTES_PER_DAY) {
    const hours = Math.floor(minutes / MINUTES_PER_HOUR);
    return tr(`${hours} ${hours === 1 ? 'hour' : 'hours'} ago`);
  }
  const days = gymDaysBetween(moment, now);
  if (days <= 1) return tr(`Yesterday, ${formatGymClock(isoString)}`);
  if (days < DAYS_AS_COUNT) return tr(`${days} days ago`);
  return dateFormatter.format(moment);
}

// Describe the exact moment a message arrived, for example "Today at 14:32", "Yesterday at 18:40" or "12 Oct 2026 at 09:05".
// The second argument is the current moment; an unreadable moment gives an empty text.
export function formatInboxMoment(isoString, now = new Date()) {
  const moment = toDate(isoString);
  if (!moment) return '';
  const days = gymDaysBetween(moment, now);
  const day = days === 0 ? 'Today' : days === 1 ? 'Yesterday' : dateFormatter.format(moment);
  return `${day} at ${formatGymClock(isoString)}`;
}
