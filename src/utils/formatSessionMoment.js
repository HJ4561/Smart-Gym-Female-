// Import the time zone of the gym.
import { GYM_TIME_ZONE } from '../constants/gymTime';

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

// Format a UTC date-time text as "Sun 25 Oct, 06:00" on the clock of the gym.
// A missing, non-text or unreadable value gives an empty text.
export function formatSessionMoment(isoText) {
  if (typeof isoText !== 'string' || isoText.trim() === '') return '';
  const date = new Date(isoText);
  if (Number.isNaN(date.getTime())) return '';
  const parts = Object.fromEntries(momentFormatter.formatToParts(date).map((part) => [part.type, part.value]));
  return `${parts.weekday} ${parts.day} ${parts.month}, ${parts.hour}:${parts.minute}`;
}
