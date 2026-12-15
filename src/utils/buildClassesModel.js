// Import the shared number reader, the time zone of the gym and the texts.
import { toNumber } from './buildDashboardModel';
import { buildSessionDates, describeAccess, isDateText } from './buildClassDates';
import { formatMoney } from './formatMoney';
import { getGymDateText } from './formatSessionTime';
import { GYM_TIME_ZONE } from '../constants/gymTime';
import { classesText } from '../data/member/classes';

// Number of days of the timetable.
const DAYS_IN_WEEK = 7;
// A clock text such as "6:00" or "18:00" at the start of a value; seconds or a time zone may follow.
const CLOCK_PATTERN = /^\s*(\d{1,2}):(\d{2})/;

// Formatter that reads the weekday on the clock of the gym.
const weekdayFormatter = new Intl.DateTimeFormat('en-US', { timeZone: GYM_TIME_ZONE, weekday: 'short' });
// Formatter that prints a calendar date as a short weekday, day and month; the date is read as UTC so the viewer's zone never shifts the day.
const shortDateFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });
// Position of every short weekday name, Monday first.
const WEEKDAY_INDEX = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Turn a code such as "high_intensity" into readable text: underscores become spaces and the first letter is a capital.
function toReadable(value) {
  const text = toText(value).replace(/_/g, ' ');
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : '';
}

// Read a clock text from the first candidate that starts with H:MM or HH:MM and normalise it to "HH:MM"; no candidate gives an empty text.
function readClock(...candidates) {
  for (const candidate of candidates) {
    const match = typeof candidate === 'string' ? CLOCK_PATTERN.exec(candidate) : null;
    if (match && Number(match[1]) <= 23 && Number(match[2]) <= 59) return `${match[1].padStart(2, '0')}:${match[2]}`;
  }
  return '';
}

// Read the first candidate that is a positive number; no candidate gives null.
function readPositive(...candidates) {
  for (const candidate of candidates) {
    const value = toNumber(candidate, Number.NaN);
    if (Number.isFinite(value) && value > 0) return value;
  }
  return null;
}

// Read the name of the trainer; the backend may send a text or an object with a name.
function readTrainer(value) {
  if (isPlainObject(value)) return toText(value.full_name) || toText(value.name);
  return toText(value);
}

// Read the first candidate that is a number of zero or more; no candidate gives null. Prices arrive as texts such as "25.00".
function readAmount(...candidates) {
  for (const candidate of candidates) {
    const value = toNumber(candidate, Number.NaN);
    if (Number.isFinite(value) && value >= 0) return value;
  }
  return null;
}

// Read a calendar date; anything that is not a real date becomes an empty text.
function readDay(value) {
  const text = toText(value).slice(0, 10);
  return isDateText(text) ? text : '';
}

// Read the offer for the whole class: the price, the number of sessions it covers and the days it is valid; no usable price gives null.
function readFullOffer(raw) {
  if (!isPlainObject(raw)) return null;
  const price = readAmount(raw.price);
  if (price === null) return null;
  return { price, sessions: readPositive(raw.sessions), until: readDay(raw.until), from: readDay(raw.from) };
}

// Build one class; the result is null without an identifier or without a weekday from 0 (Monday) to 6 (Sunday).
// The start and end times and the capacity are not documented, so they are read defensively and stay empty when missing.
// A paid class also carries its prices, its first and last day, the access of the member and the dates on which one session can be booked;
// today (a calendar date on the gym clock) only matters for those dates and can be passed in so tests need no clock.
export function buildClass(raw, { today } = {}) {
  if (!isPlainObject(raw)) return null;
  const hasId = (typeof raw.id === 'number' && Number.isFinite(raw.id)) || toText(raw.id) !== '';
  const dayOfWeek = toNumber(raw.day_of_week, Number.NaN);
  if (!hasId || !Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > DAYS_IN_WEEK - 1) return null;
  const category = toText(raw.category);
  const level = toText(raw.level);
  const spotsLeft = toNumber(raw.spots_left, null);
  const myStatus = raw.my_status === 'enrolled' || raw.my_status === 'waitlist' ? raw.my_status : null;
  const position = toNumber(raw.my_waitlist_position, null);
  const isPaid = raw.is_paid === true;
  const startsOn = readDay(raw.starts_on);
  const endsOn = readDay(raw.ends_on);
  return {
    id: raw.id,
    name: toText(raw.name),
    category,
    categoryLabel: toText(raw.category_label) || toReadable(category),
    level,
    levelLabel: toText(raw.level_label) || toReadable(level),
    description: toText(raw.description),
    trainer: readTrainer(raw.trainer),
    // Identifier of the coach; null when the backend sends none.
    trainerId: raw.trainer_id ?? (isPlainObject(raw.trainer) ? raw.trainer.id : null) ?? null,
    // Room or studio where the class takes place; empty when the backend sends none.
    location: toText(raw.location),
    dayOfWeek,
    startTime: readClock(raw.start_time, raw.time, raw.start),
    endTime: readClock(raw.end_time),
    durationMinutes: readPositive(raw.duration_minutes, raw.duration),
    capacity: toNumber(raw.capacity, null),
    spotsLeft,
    myStatus,
    waitlistPosition: myStatus === 'waitlist' && Number.isInteger(position) ? position : null,
    isFull: spotsLeft === 0,
    isPaid,
    pricePerSession: isPaid ? readAmount(raw.price_per_session) : null,
    fullPrice: isPaid ? readAmount(raw.full_price) : null,
    fullOffer: isPaid ? readFullOffer(raw.full_offer) : null,
    startsOn,
    endsOn,
    // True or false as the backend says; null when the backend does not say, which is treated as locked.
    locked: typeof raw.locked === 'boolean' ? raw.locked : null,
    access: isPaid ? describeAccess(raw.my_access) : { kind: '', dates: [] },
    dates: isPaid ? buildSessionDates({ sessionDates: raw.session_dates, weekday: dayOfWeek, startsOn, endsOn, today: today ?? getGymDateText() }) : [],
  };
}

// Build the timetable: the seven day names and the valid classes.
export function buildClassesModel(raw, options) {
  const source = isPlainObject(raw) ? raw : {};
  // The day names of the backend are used only when there are seven usable names.
  const usable = Array.isArray(source.days) && source.days.length === DAYS_IN_WEEK && source.days.every((day) => toText(day) !== '');
  return {
    days: usable ? source.days.map(toText) : classesText.fallbackDays,
    classes: Array.isArray(source.classes) ? source.classes.map((item) => buildClass(item, options)).filter(Boolean) : [],
  };
}

// Sort key of a class: a known start time first, and an unknown time after the others.
function compareClasses(first, second) {
  if (first.startTime !== second.startTime) {
    if (first.startTime === '') return 1;
    if (second.startTime === '') return -1;
    return first.startTime.localeCompare(second.startTime);
  }
  return first.name.localeCompare(second.name);
}

// Build the options of a filter from the classes: one option per distinct code, ordered by label; "codeKey" and "labelKey" name the fields of the class model.
export function buildClassChoices(classes, codeKey, labelKey) {
  const options = new Map();
  (Array.isArray(classes) ? classes : []).forEach((item) => {
    const code = item[codeKey];
    if (code !== null && code !== undefined && String(code) !== '' && !options.has(String(code))) options.set(String(code), item[labelKey] || String(code));
  });
  return [...options].map(([value, label]) => ({ value, label })).sort((first, second) => first.label.localeCompare(second.label));
}

// Split the classes into seven lists, Monday first, each sorted by start time and then by name.
export function groupByDay(classes) {
  const days = Array.from({ length: DAYS_IN_WEEK }, () => []);
  (Array.isArray(classes) ? classes : []).forEach((item) => {
    if (days[item.dayOfWeek]) days[item.dayOfWeek].push(item);
  });
  return days.map((list) => list.sort(compareClasses));
}

// Count the classes of the week, the ones the member is booked into and the ones the member waits for.
export function summarizeClasses(classes) {
  const list = Array.isArray(classes) ? classes : [];
  return {
    total: list.length,
    booked: list.filter((item) => item.myStatus === 'enrolled').length,
    waitlisted: list.filter((item) => item.myStatus === 'waitlist').length,
  };
}

// List the classes the member holds a place in, ordered by weekday and then by start time.
// A class counts when the member is booked into it every week, or has paid for the whole class or for at least one of its sessions.
export function listMyClasses(classes) {
  const list = Array.isArray(classes) ? classes : [];
  const held = list.filter((item) => item.myStatus === 'enrolled' || item.access?.kind === 'full' || (item.access?.kind === 'session' && item.access.dates.length > 0));
  return held.sort((first, second) => first.dayOfWeek - second.dayOfWeek || compareClasses(first, second));
}

// Describe the time of a class: "18:00 – 19:00", "18:00 · 60 min", "18:00" or a text for an unknown time.
export function formatClassTime(item) {
  const { timeUnknown, durationSuffix } = classesText.card;
  if (!item?.startTime) return timeUnknown;
  if (item.endTime) return `${item.startTime} – ${item.endTime}`;
  if (item.durationMinutes) return `${item.startTime} · ${item.durationMinutes} ${durationSuffix}`;
  return item.startTime;
}

// Format a calendar date (YYYY-MM-DD) as a short text such as "Mon 23 Nov"; anything that is not a real date gives an empty text.
export function formatClassDate(dateText) {
  if (!isDateText(dateText)) return '';
  const [year, month, day] = dateText.split('-').map(Number);
  const parts = Object.fromEntries(shortDateFormatter.formatToParts(new Date(Date.UTC(year, month - 1, day))).map((part) => [part.type, part.value]));
  return `${parts.weekday} ${parts.day} ${parts.month}`;
}

// Return the weekday of a moment on the clock of the gym, with Monday as 0 and Sunday as 6.
export function getGymWeekdayIndex(now = new Date()) {
  return WEEKDAY_INDEX[weekdayFormatter.format(now)] ?? 0;
}

// Format a price of a class as "SAR 25.00"; anything that is not a number gives an empty text.
export function formatClassPrice(value) {
  return typeof value === 'number' && Number.isFinite(value) ? `${classesText.card.currency} ${formatMoney(value)}` : '';
}

// Find the price of paying a class in one of the two ways: the whole class (the offer price, otherwise the full price) or one session.
// The result is null when the price is not known, so the screens never show an invented amount.
export function getClassPrice(item, kind) {
  if (!isPlainObject(item)) return null;
  if (kind === 'full') return item.fullOffer?.price ?? item.fullPrice ?? null;
  if (kind === 'session') return item.pricePerSession ?? null;
  return null;
}

// Build the answer of a booking: the sentence of the backend, the new status and the updated class.
export function buildBookingResult(raw) {
  const source = isPlainObject(raw) ? raw : {};
  return { detail: toText(source.detail), status: toText(source.status), classItem: buildClass(source.class) };
}

// Read one message or video that the coach shared with a class; an entry without an id gives null.
function buildClassPost(raw) {
  if (!raw || typeof raw !== 'object' || raw.id === undefined || raw.id === null) return null;
  const text = (value) => (typeof value === 'string' ? value.trim() : '');
  return {
    id: raw.id,
    kind: raw.kind === 'video' ? 'video' : 'message',
    title: text(raw.title),
    body: text(raw.body),
    videoUrl: text(raw.video_url),
    thumbnailUrl: text(raw.thumbnail_url),
    forDate: /^\d{4}-\d{2}-\d{2}/.exec(text(raw.for_date))?.[0] ?? '',
    createdAt: text(raw.created_at),
  };
}

// Convert the answer of the posts call (a list or an object with a list) into posts, newest first.
export function buildClassPosts(raw) {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : Array.isArray(raw?.posts) ? raw.posts : [];
  return list
    .map(buildClassPost)
    .filter(Boolean)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
