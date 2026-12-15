// Import the time zone of the gym and the length of the payment hold.
import { GYM_TIME_ZONE, SESSION_HOLD_MINUTES } from '../constants/gymTime';

// Milliseconds in one minute, used to calculate the end of a payment hold.
const MINUTE_MS = 60000;

// Formatter that splits a moment into weekday, day, month, hour and minute on the clock of the gym.
const momentFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: GYM_TIME_ZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  // The 23-hour cycle keeps midnight as "00:00" instead of "24:00".
  hourCycle: 'h23',
});

// Formatter that splits a moment into hour, minute and second on the clock of the gym.
const clockSecondsFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: GYM_TIME_ZONE, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });

// Formatter that splits a moment into day, month, year and the clock with seconds on the clock of the gym.
const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: GYM_TIME_ZONE, day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });

// Formatter that splits a moment into the calendar date of the gym.
const dateFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: GYM_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });

// Turn a date-time text into a Date, or return null when the value cannot be read.
function toDate(value) {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

// Collect the parts of a formatted moment into an object keyed by the type of the part.
function partsOf(formatter, date) {
  return Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]));
}

// Format a date-time as "Sat 25 Oct · 06:00" on the clock of the gym; an unreadable value gives an empty text.
export function formatSessionMoment(iso) {
  const date = toDate(iso);
  if (!date) return '';
  const { weekday, day, month, hour, minute } = partsOf(momentFormatter, date);
  return `${weekday} ${day} ${month} · ${hour}:${minute}`;
}

// Format a date-time as HH:MM on the clock of the gym; an unreadable value gives an empty text.
export function formatGymClock(iso) {
  const date = toDate(iso);
  if (!date) return '';
  const { hour, minute } = partsOf(momentFormatter, date);
  return `${hour}:${minute}`;
}

// Format a date-time as HH:MM:SS on the clock of the gym; an unreadable value gives an empty text.
export function formatGymClockSeconds(iso) {
  const date = toDate(iso);
  if (!date) return '';
  const { hour, minute, second } = partsOf(clockSecondsFormatter, date);
  return `${hour}:${minute}:${second}`;
}

// Format a date-time as "05 Nov 2026, 19:32:09" on the clock of the gym; an unreadable value gives an empty text.
export function formatGymDateTime(iso) {
  const date = toDate(iso);
  if (!date) return '';
  const { day, month, year, hour, minute, second } = partsOf(dateTimeFormatter, date);
  return `${day} ${month} ${year}, ${hour}:${minute}:${second}`;
}

// Return the calendar date (YYYY-MM-DD) that a moment has in the gym time zone.
export function getGymDateText(date = new Date()) {
  const { year, month, day } = partsOf(dateFormatter, date);
  return `${year}-${month}-${day}`;
}

// Add whole days to a YYYY-MM-DD text with UTC arithmetic, so daylight saving time and month ends never matter; an unreadable text gives an empty text.
export function addDaysToDateText(text, days) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof text === 'string' ? text : '');
  if (!match) return '';
  const [, year, month, day] = match;
  const shifted = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day) + days));
  return shifted.toISOString().slice(0, 10);
}

// Return the moment at which the payment hold of a session ends, or null when the creation time cannot be read.
export function getHoldEnd(createdAtIso) {
  const created = toDate(createdAtIso);
  return created ? new Date(created.getTime() + SESSION_HOLD_MINUTES * MINUTE_MS) : null;
}
