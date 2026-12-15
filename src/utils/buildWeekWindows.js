// Import the number readers and the helpers that the model shares with the other screens.
import { toNumber } from './buildDashboardModel';
import { parseDecimal } from './parseFormNumber';
import { adminTrainerHoursText } from '../data/admin/trainerHours';

// Number of days of the repeating week; the week starts on Monday, which is day 0.
const DAY_COUNT = 7;
// Pattern of a clock time of the week; seconds are accepted and dropped.
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/;

// Read a clock time as "HH:MM"; anything else gives an empty text.
function readTime(value) {
  const match = TIME_PATTERN.exec(typeof value === 'string' ? value.trim() : '');
  return match ? `${match[1]}:${match[2]}` : '';
}

// Turn "HH:MM" into minutes after midnight, or null when the text is not a time.
function toMinutes(time) {
  const match = TIME_PATTERN.exec(typeof time === 'string' ? time : '');
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

// Create the seven empty days of a week.
const emptyWeek = () => Array.from({ length: DAY_COUNT }, () => ({ windows: [] }));

// Build the plain trainer of the hours page from one backend item; it never throws for missing or wrongly typed fields.
export function buildTrainerHours(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const week = emptyWeek();
  (Array.isArray(source.windows) ? source.windows : []).forEach((item) => {
    const day = toNumber(item?.day_of_week, -1);
    const start = readTime(item?.start_time);
    const end = readTime(item?.end_time);
    // A window with an invalid day or an invalid time is skipped.
    if (!Number.isInteger(day) || day < 0 || day >= DAY_COUNT || !start || !end) return;
    week[day].windows.push({ start, end });
  });
  week.forEach((day) => day.windows.sort((a, b) => a.start.localeCompare(b.start)));
  return {
    id: source.id ?? null,
    name: typeof source.name === 'string' ? source.name.trim() : '',
    title: typeof source.title === 'string' ? source.title.trim() : '',
    photoUrl: typeof source.photo_url === 'string' ? source.photo_url.trim() : '',
    hourlyRate: toNumber(source.hourly_rate, null),
    accepting: source.is_accepting_clients === true,
    offers1on1: source.offers_1on1 === true,
    upcomingSessions: toNumber(source.upcoming_sessions),
    week,
  };
}

// Hours of one window as a number; a window that ends before it starts counts as zero.
export function getWindowHours(window) {
  const start = toMinutes(window?.start);
  const end = toMinutes(window?.end);
  if (start === null || end === null || end <= start) return 0;
  return (end - start) / 60;
}

// Round a number of hours to at most two decimals.
const roundHours = (hours) => Math.round(hours * 100) / 100;

// Total hours of one day.
export function getDayHours(day) {
  return roundHours((day?.windows ?? []).reduce((sum, window) => sum + getWindowHours(window), 0));
}

// Total hours of the whole week of a trainer, as a number with up to two decimals.
export function getWeekHours(trainer) {
  return roundHours((trainer?.week ?? []).reduce((sum, day) => sum + getDayHours(day), 0));
}

// Turn the week into the flat list of windows that the backend expects; the times are "HH:MM".
export function buildWindowsBody(week) {
  return week.flatMap((day, index) => day.windows.map((window) => ({ day_of_week: index, start_time: window.start, end_time: window.end })));
}

// Check the week of the editor; the result is the message of the first broken rule or an empty text.
// Every window needs a start before its end, the windows of a day may not overlap and a day has at most three windows.
export function validateWeek(week) {
  const { days, errors, editor } = adminTrainerHoursText;
  for (let index = 0; index < week.length; index += 1) {
    const name = days[index]?.long ?? '';
    const windows = week[index].windows;
    if (windows.length > editor.maxWindows) return errors.windowsMany(name);
    for (const window of windows) {
      const start = toMinutes(window.start);
      const end = toMinutes(window.end);
      if (start === null || end === null) return errors.windowIncomplete(name);
      if (start >= end) return errors.windowOrder(name);
    }
    const ordered = [...windows].sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
    for (let position = 1; position < ordered.length; position += 1) {
      if (toMinutes(ordered[position].start) < toMinutes(ordered[position - 1].end)) return errors.windowOverlap(name);
    }
  }
  return '';
}

// Build the figures of the four statistic tiles from the loaded trainers.
export function buildHoursSummary(list) {
  const rates = list.map((trainer) => trainer.hourlyRate).filter((rate) => typeof rate === 'number');
  return {
    trainers: list.length,
    weeklyHours: roundHours(list.reduce((sum, trainer) => sum + getWeekHours(trainer), 0)),
    upcoming: list.reduce((sum, trainer) => sum + trainer.upcomingSessions, 0),
    averageRate: rates.length ? rates.reduce((sum, rate) => sum + rate, 0) / rates.length : null,
  };
}

// Turn a trainer into the draft of the hours editor; the rate is kept as text until it is saved.
export function buildHoursDraft(trainer) {
  return {
    rate: trainer.hourlyRate === null ? '' : String(trainer.hourlyRate),
    accepting: trainer.accepting,
    offers1on1: trainer.offers1on1,
    week: trainer.week.map((day) => ({ windows: day.windows.map((window) => ({ ...window })) })),
  };
}

// Copy the first day that has windows to the other six days.
export function applyFirstDayToAll(week) {
  const source = week.find((day) => day.windows.length > 0);
  if (!source) return week;
  return week.map(() => ({ windows: source.windows.map((window) => ({ ...window })) }));
}

// Check the draft of the hours editor; the result is { error: text } or { values } with the rate as a number.
export function parseHoursDraft(draft) {
  const { errors, editor } = adminTrainerHoursText;
  const hourlyRate = parseDecimal(draft.rate);
  if (hourlyRate === null || hourlyRate > editor.maxRate) return { error: errors.rateInvalid, field: 'rate' };
  const weekError = validateWeek(draft.week);
  if (weekError) return { error: weekError, field: 'week' };
  return { values: { hourlyRate, accepting: Boolean(draft.accepting), offers1on1: Boolean(draft.offers1on1), week: draft.week } };
}
