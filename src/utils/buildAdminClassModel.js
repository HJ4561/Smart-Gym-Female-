// Import the number reader and the helpers that the model shares with the other screens.
import { toNumber } from './buildDashboardModel';
import { parseDecimal, parseWhole } from './parseFormNumber';
import { isDateText } from './buildClassDates';
import { formatMoney } from './formatMoney';
import { humanizeCode } from './humanizeCode';
import { getInitials } from './getInitials';
import { adminClassesText } from '../data/admin/classes';

// Names of the backend fields that belong to the form fields, so the messages of the backend show under the right control.
export const CLASS_FIELD_KEYS = {
  name: 'name',
  category: 'category',
  level: 'level',
  day: 'day_of_week',
  startTime: 'start_time',
  duration: 'duration_minutes',
  capacity: 'capacity',
  location: 'location',
  trainer: 'trainer',
  description: 'description',
  pricePerSession: 'price_per_session',
  fullPrice: 'full_price',
  startsOn: 'starts_on',
  endsOn: 'ends_on',
  paused: 'is_active',
};

// A clock text such as "6:00" or "18:00:00" at the start of a value.
const CLOCK_PATTERN = /^\s*(\d{1,2}):(\d{2})/;
// The value of a time input: two digits, a colon and two digits.
const TIME_INPUT_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Read the calendar date at the start of a date or date-time text; anything else gives an empty text.
function readDate(value) {
  const text = typeof value === 'string' ? value.trim().slice(0, 10) : '';
  return isDateText(text) ? text : '';
}

// Read the whole-class offer of a paid class: { price, sessions, until, from }; without a readable price there is no offer.
function readFullOffer(raw) {
  if (!isObject(raw)) return null;
  const price = toNumber(raw.price, null);
  if (price === null) return null;
  return { price, sessions: toNumber(raw.sessions, null), until: readDate(raw.until), from: readDate(raw.from) };
}

// Write a price as the decimal text the backend expects: a whole amount without decimals, any other amount with two.
export function toPriceText(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

// Format an amount as "SAR 20.00"; anything that is not a number gives an empty text.
export function formatAdminPrice(value) {
  return typeof value === 'number' && Number.isFinite(value) ? `${adminClassesText.paid.currency} ${formatMoney(value)}` : '';
}

// Read the first of several fields that holds a number; no number gives null.
function firstNumber(source, keys) {
  for (const key of keys) {
    const value = toNumber(source[key], null);
    if (value !== null) return value;
  }
  return null;
}

// Read a clock text from the first candidate that starts with H:MM or HH:MM and normalise it to "HH:MM"; no candidate gives an empty text.
function readClock(...candidates) {
  for (const candidate of candidates) {
    const match = typeof candidate === 'string' ? CLOCK_PATTERN.exec(candidate) : null;
    if (match && Number(match[1]) <= 23 && Number(match[2]) <= 59) return `${match[1].padStart(2, '0')}:${match[2]}`;
  }
  return '';
}

// Read the name and the id of the trainer of a class; the trainer is a name text or an object with a name.
function readTrainer(source) {
  const trainer = source.trainer;
  const name = isObject(trainer) ? toText(trainer.name) || toText(trainer.full_name) || toText(trainer.user_name) : toText(trainer);
  const id = source.trainer_id ?? (isObject(trainer) ? trainer.id : null) ?? null;
  return { id, name };
}

// Build the plain class of the screen from one backend class; an item without a valid weekday (0 to 6) gives null and is skipped.
export function buildAdminClass(raw) {
  const source = isObject(raw) ? raw : {};
  const dayOfWeek = toNumber(source.day_of_week, null);
  if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) return null;
  const capacity = toNumber(source.capacity, null);
  const spotsLeft = toNumber(source.spots_left, null);
  // The booked count is read from the first field that has a number; without one it follows from the free spots.
  const booked = firstNumber(source, ['enrolled_count', 'booked_count', 'booked', 'enrolled']) ?? (capacity !== null && spotsLeft !== null ? capacity - spotsLeft : null);
  const trainer = readTrainer(source);
  return {
    id: source.id ?? null,
    name: toText(source.name),
    category: toText(source.category),
    categoryLabel: toText(source.category_label) || humanizeCode(toText(source.category)),
    level: toText(source.level),
    levelLabel: toText(source.level_label) || humanizeCode(toText(source.level)),
    description: toText(source.description),
    trainerId: trainer.id,
    trainerName: trainer.name,
    dayOfWeek,
    startTime: readClock(source.start_time, source.time),
    durationMinutes: toNumber(source.duration_minutes, null),
    capacity,
    location: toText(source.location),
    booked,
    waitlist: firstNumber(source, ['waitlist_count', 'waitlisted', 'waitlist']),
    // A class is paused when the backend says it is inactive or paused, in any of the three ways.
    paused: source.is_active === false || source.is_paused === true || toText(source.status) === 'paused',
    // Prices and dates of a paid class; a class is paid only when the backend says so.
    isPaid: source.is_paid === true,
    pricePerSession: toNumber(source.price_per_session, null),
    fullPrice: toNumber(source.full_price, null),
    startsOn: readDate(source.starts_on),
    endsOn: readDate(source.ends_on),
    fullOffer: readFullOffer(source.full_offer),
  };
}

// Add minutes to a clock text such as "06:00" and return the clock text of the result; the day wraps around at midnight.
function addMinutes(clock, minutes) {
  const [hours, mins] = clock.split(':').map(Number);
  const total = (hours * 60 + mins + minutes) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

// Describe the standing slot of a class and its booked spots, for example "Mondays 06:00–06:10 · 2/10 booked".
// Parts that are not known are left out.
export function describeClassSlot(item) {
  const { weekdaysLong } = adminClassesText.schedule;
  const day = weekdaysLong[item.dayOfWeek] ? `${weekdaysLong[item.dayOfWeek]}s` : '';
  const hasEnd = item.startTime && typeof item.durationMinutes === 'number' && item.durationMinutes > 0;
  const time = item.startTime ? (hasEnd ? `${item.startTime}–${addMinutes(item.startTime, item.durationMinutes)}` : item.startTime) : '';
  const spots = typeof item.booked === 'number' && typeof item.capacity === 'number' ? adminClassesText.form.bookedSummary(item.booked, item.capacity) : '';
  return [[day, time].filter(Boolean).join(' '), spots].filter(Boolean).join(' · ');
}

// Build the figures of the six statistic tiles from the answer of the statistics endpoint.
export function buildClassStats(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    total: toNumber(source.total_classes),
    paused: toNumber(source.paused),
    booked: toNumber(source.active_enrollments),
    fillRate: toNumber(source.fill_rate),
    full: toNumber(source.full_classes),
    waitlisted: toNumber(source.waitlisted),
    members: toNumber(source.members_booked),
  };
}

// Return the rows of the timetable grid: the distinct start times in time order; classes without a time share a last row, which is the empty text.
export function buildGridRows(classes) {
  const times = [...new Set(classes.map((item) => item.startTime).filter(Boolean))].sort();
  return classes.some((item) => !item.startTime) ? [...times, ''] : times;
}

// Return the distinct locations of the classes in order of first appearance; classes without a location add nothing.
export function buildLocations(classes) {
  return [...new Set(classes.map((item) => item.location).filter(Boolean))];
}

// Build the options of the category or the level select from the loaded classes plus the values that are always offered.
// Every option is { value, label }; the label of a loaded class wins over the readable form of the code.
export function buildChoiceOptions(classes, { valueKey, labelKey, defaults }) {
  const options = new Map();
  defaults.forEach((code) => options.set(code, humanizeCode(code)));
  classes.forEach((item) => {
    const code = item[valueKey];
    if (!code) return;
    // A readable label from the backend is never replaced by the plain readable form of the code that another class has.
    const plain = humanizeCode(code);
    if (!options.has(code) || options.get(code) === plain) options.set(code, item[labelKey] || plain);
  });
  return [...options].map(([value, label]) => ({ value, label }));
}

// Build the options of the coach filter from the classes: one option per trainer, with the trainer id as the value and the name as the label.
// Classes without a trainer or without a trainer name add nothing.
export function buildTrainerOptions(classes) {
  const options = new Map();
  classes.forEach((item) => {
    if (item.trainerId === null || item.trainerId === undefined || !item.trainerName) return;
    options.set(String(item.trainerId), item.trainerName);
  });
  return [...options].map(([value, label]) => ({ value, label }));
}

// Turn a class into the text draft that fills the form fields; without a class the draft is empty, and the prefill can set the day and the time.
export function buildClassDraft(item, prefill) {
  const { defaults } = adminClassesText.form;
  if (!item) {
    return {
      name: '',
      category: defaults.category,
      level: defaults.level,
      day: String(prefill?.dayOfWeek ?? 0),
      startTime: prefill?.startTime ?? '',
      duration: '',
      capacity: '',
      location: '',
      trainer: '',
      pricePerSession: '',
      fullPrice: '',
      startsOn: '',
      endsOn: '',
      description: '',
      paused: false,
    };
  }
  return {
    name: item.name,
    category: item.category,
    level: item.level,
    day: String(item.dayOfWeek),
    startTime: item.startTime,
    duration: item.durationMinutes === null ? '' : String(item.durationMinutes),
    capacity: item.capacity === null ? '' : String(item.capacity),
    location: item.location,
    trainer: item.trainerId === null || item.trainerId === undefined ? '' : String(item.trainerId),
    pricePerSession: item.pricePerSession ? toPriceText(item.pricePerSession) : '',
    fullPrice: item.fullPrice ? toPriceText(item.fullPrice) : '',
    startsOn: item.startsOn ?? '',
    endsOn: item.endsOn ?? '',
    description: item.description,
    paused: item.paused,
  };
}

// Check one price text: empty gives the empty value, a valid amount gives the number, anything else gives the error text.
function readPrice(text, emptyValue, limits, errorText) {
  const value = String(text ?? '').trim();
  if (value === '') return { value: emptyValue };
  const number = parseDecimal(value);
  return number === null || number > limits.priceMax ? { error: errorText } : { value: number };
}

// Check the draft of the class form; the result is { error: { field: text } } or { values } with numbers as numbers.
// The last session date is required when requireEnd is set and always for a class that has a session price.
export function parseClassDraft(draft, { requireEnd = false } = {}) {
  const { limits, errors: texts } = adminClassesText.form;
  const errors = {};
  const name = draft.name.trim();
  const category = draft.category.trim();
  const level = draft.level.trim();
  const startTime = draft.startTime.trim();
  const location = draft.location.trim();
  const description = draft.description.trim();

  if (!name) errors.name = texts.nameRequired;
  else if (name.length > limits.name) errors.name = texts.nameLong;
  if (!category) errors.category = texts.categoryRequired;
  if (!level) errors.level = texts.levelRequired;

  // The day is a whole number from Monday (0) to Sunday (6).
  const dayOfWeek = parseWhole(draft.day);
  if (dayOfWeek === null || dayOfWeek > 6) errors.day = texts.dayInvalid;

  if (!startTime) errors.startTime = texts.startTimeRequired;
  else if (!TIME_INPUT_PATTERN.test(startTime)) errors.startTime = texts.startTimeRequired;

  const durationMinutes = parseWhole(draft.duration);
  if (durationMinutes === null || durationMinutes < limits.minDuration || durationMinutes > limits.maxDuration) errors.duration = texts.durationInvalid;
  const capacity = parseWhole(draft.capacity);
  if (capacity === null || capacity < limits.minCapacity || capacity > limits.maxCapacity) errors.capacity = texts.capacityInvalid;

  if (location.length > limits.location) errors.location = texts.locationLong;
  if (description.length > limits.description) errors.description = texts.descriptionLong;

  // Prices: an empty session price is free, an empty whole-class price is none; a whole-class price needs a session price above zero.
  const session = readPrice(draft.pricePerSession, 0, limits, texts.priceInvalid);
  if (session.error) errors.pricePerSession = session.error;
  const whole = readPrice(draft.fullPrice, null, limits, texts.priceInvalid);
  if (whole.error) errors.fullPrice = whole.error;
  else if (whole.value !== null && !session.error && !(session.value > 0)) errors.fullPrice = texts.fullPriceNeedsSession;

  // Dates: both are real calendar dates and the last one is not before the first one; the browser never judges whether a date lies in the past.
  const startsOn = String(draft.startsOn ?? '').trim();
  const endsOn = String(draft.endsOn ?? '').trim();
  if (startsOn && !isDateText(startsOn)) errors.startsOn = texts.dateInvalid;
  if (endsOn && !isDateText(endsOn)) errors.endsOn = texts.dateInvalid;
  else if (!endsOn && (requireEnd || session.value > 0)) errors.endsOn = texts.endsOnRequired;
  else if (startsOn && endsOn && !errors.startsOn && endsOn < startsOn) errors.endsOn = texts.endBeforeStart;

  if (Object.keys(errors).length) return { error: errors };
  // The trainer select holds an id or nothing.
  const trainerText = draft.trainer.trim();
  const trainerId = trainerText === '' ? null : Number.isFinite(Number(trainerText)) ? Number(trainerText) : trainerText;
  return { values: { name, category, level, dayOfWeek, startTime, durationMinutes, capacity, location, trainerId, pricePerSession: session.value, fullPrice: whole.value, startsOn, endsOn, description, paused: Boolean(draft.paused) } };
}

// Build the backend body of a class from validated values.
// Without an original class the body of a new class is built (empty optional values are left out);
// with one, only the fields that changed are included, the trainer as an id or null and the paused switch as is_active.
export function buildClassBody(values, original) {
  if (!original) {
    const body = {
      name: values.name,
      category: values.category,
      day_of_week: values.dayOfWeek,
      start_time: values.startTime,
      duration_minutes: values.durationMinutes,
      capacity: values.capacity,
      level: values.level,
      price_per_session: toPriceText(values.pricePerSession ?? 0),
      full_price: values.fullPrice === null || values.fullPrice === undefined ? null : toPriceText(values.fullPrice),
      starts_on: values.startsOn || null,
      ends_on: values.endsOn || null,
    };
    if (values.location) body.location = values.location;
    if (values.trainerId !== null) body.trainer = values.trainerId;
    if (values.description) body.description = values.description;
    return body;
  }
  const changes = {};
  if (values.name !== original.name) changes.name = values.name;
  if (values.category !== original.category) changes.category = values.category;
  if (values.level !== original.level) changes.level = values.level;
  if (values.dayOfWeek !== original.dayOfWeek) changes.day_of_week = values.dayOfWeek;
  if (values.startTime !== original.startTime) changes.start_time = values.startTime;
  if (values.durationMinutes !== original.durationMinutes) changes.duration_minutes = values.durationMinutes;
  if (values.capacity !== original.capacity) changes.capacity = values.capacity;
  if (values.location !== original.location) changes.location = values.location;
  if (values.description !== original.description) changes.description = values.description;
  if (String(values.trainerId ?? '') !== String(original.trainerId ?? '')) changes.trainer = values.trainerId;
  const sessionPrice = values.pricePerSession ?? 0;
  if (sessionPrice !== (original.pricePerSession ?? 0)) changes.price_per_session = toPriceText(sessionPrice);
  const fullPrice = values.fullPrice ?? null;
  if (fullPrice !== (original.fullPrice ?? null)) changes.full_price = fullPrice === null ? null : toPriceText(fullPrice);
  if ((values.startsOn || '') !== (original.startsOn || '')) changes.starts_on = values.startsOn || null;
  if ((values.endsOn || '') !== (original.endsOn || '')) changes.ends_on = values.endsOn || null;
  if (values.paused !== original.paused) changes.is_active = !values.paused;
  return changes;
}

// Build one member of a roster from a roster entry of the backend; it never throws.
function buildRosterEntry(raw) {
  const source = isObject(raw) ? raw : {};
  const email = toText(source.email);
  const name = toText(source.name) || email;
  return {
    id: source.id ?? null,
    memberId: source.member_id ?? null,
    name,
    email,
    initials: getInitials(name),
    status: toText(source.status).toLowerCase(),
    since: toText(source.since),
  };
}

// Build one paid session of a class from a backend entry; an entry without a readable date gives null.
// The count is the number in count or booked, or the length of the members list; without any of them it is zero.
function buildPaidSession(raw) {
  if (!isObject(raw)) return null;
  const date = readDate(raw.date) || readDate(raw.session_date);
  if (!date) return null;
  const count = firstNumber(raw, ['count', 'booked']) ?? (Array.isArray(raw.members) ? raw.members.length : 0);
  return { date, count };
}

// Build the roster of a class: the class itself, the members split into booked, waitlisted and other status texts, and the paid sessions.
export function buildRosterModel(raw) {
  const source = isObject(raw) ? raw : {};
  const entries = (Array.isArray(source.roster) ? source.roster : []).map(buildRosterEntry);
  return {
    item: buildAdminClass(source.class),
    booked: entries.filter((entry) => entry.status === 'booked'),
    waitlist: entries.filter((entry) => entry.status === 'waitlist' || entry.status === 'waitlisted'),
    other: entries.filter((entry) => !['booked', 'waitlist', 'waitlisted'].includes(entry.status)),
    paidSessions: (Array.isArray(source.sessions) ? source.sessions : []).map(buildPaidSession).filter(Boolean),
  };
}
