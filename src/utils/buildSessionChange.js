// Import the time zone of the gym and the texts of the change drawer.
import { GYM_TIME_ZONE } from '../constants/gymTime';
import { adminTrainerSessionsText } from '../data/admin/trainerSessions';

// Formatter that reads a moment on the clock of the gym, second by second.
const clockFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: GYM_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

// Pattern of the date and the time that the two inputs of the drawer hand over.
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

// Read a moment as its parts on the clock of the gym.
function readClock(date) {
  return Object.fromEntries(clockFormatter.formatToParts(date).map((part) => [part.type, part.value]));
}

// Offset of the gym clock from UTC at a moment, in milliseconds.
function gymOffsetMs(date) {
  const parts = readClock(date);
  const clockAsUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute), Number(parts.second));
  return clockAsUtc - Math.floor(date.getTime() / 1000) * 1000;
}

// Split a UTC date-time text into the date "YYYY-MM-DD" and the time "HH:MM" of the gym clock; an unreadable value gives empty texts.
export function splitGymMoment(isoText) {
  const date = new Date(isoText);
  if (typeof isoText !== 'string' || Number.isNaN(date.getTime())) return { date: '', time: '' };
  const parts = readClock(date);
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

// Turn a date and a time typed on the clock of the gym into a UTC date-time text; anything unreadable gives an empty text.
export function gymMomentToIso(dateText, timeText) {
  const dateMatch = DATE_PATTERN.exec(dateText);
  const timeMatch = TIME_PATTERN.exec(timeText);
  if (!dateMatch || !timeMatch) return '';
  const clock = Date.UTC(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3]), Number(timeMatch[1]), Number(timeMatch[2]));
  // The offset is read twice so a moment near a clock change still lands on the right instant.
  const firstGuess = new Date(clock - gymOffsetMs(new Date(clock)));
  return new Date(clock - gymOffsetMs(firstGuess)).toISOString().replace('.000Z', 'Z');
}

// Turn a session into the draft of the change drawer; the length is kept as text until it is saved.
export function buildChangeDraft(session) {
  const { date, time } = splitGymMoment(session.scheduledAt);
  const { delayOptions } = adminTrainerSessionsText.change;
  return {
    mode: 'delay',
    delay: delayOptions.includes(15) ? 15 : delayOptions[0],
    date,
    time,
    duration: session.durationMinutes === null ? '' : String(session.durationMinutes),
    focus: session.focusArea,
    notes: session.notes,
    reason: '',
  };
}

// Check the draft of the change drawer; the result is { error, field } or { body, mode, delay } with the body the backend expects.
export function parseChangeDraft(draft, session, now = new Date()) {
  const { errors, minLength, maxLength } = adminTrainerSessionsText.change;
  const duration = /^\d+$/.test(draft.duration.trim()) ? Number(draft.duration) : NaN;
  if (!Number.isInteger(duration) || duration < minLength || duration > maxLength) return { error: errors.lengthInvalid, field: 'duration' };
  const body = { duration_minutes: duration, focus_area: draft.focus.trim(), notes: draft.notes.trim(), reason: draft.reason.trim() };
  if (draft.mode === 'delay') body.delay_minutes = draft.delay;
  if (draft.mode === 'move') {
    const moment = gymMomentToIso(draft.date, draft.time);
    if (!moment) return { error: errors.momentMissing, field: 'moment' };
    if (new Date(moment).getTime() === new Date(session.scheduledAt).getTime()) return { error: errors.momentSame, field: 'moment' };
    if (new Date(moment).getTime() <= now.getTime()) return { error: errors.momentPast, field: 'moment' };
    body.scheduled_at = moment;
  }
  return { body, mode: draft.mode, delay: draft.delay };
}
