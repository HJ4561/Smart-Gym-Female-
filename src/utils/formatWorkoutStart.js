// Import the time zone of the gym and the helper that reads the calendar date on the clock of the gym.
import { GYM_TIME_ZONE } from '../constants/gymTime';
import { getGymDateText } from './formatSessionTime';

// Formatter that prints a clock time such as "10:35 AM" on the clock of the gym.
const clockFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: GYM_TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
});

// Formatter that prints a short calendar day such as "16 Nov" on the clock of the gym.
const dayFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: GYM_TIME_ZONE,
  day: 'numeric',
  month: 'short',
});

// Format the start of a workout: only the clock time when it started today, otherwise the day and the clock time.
// A missing or unreadable value gives an empty text.
export function formatWorkoutStart(startedAt, now = new Date()) {
  if (typeof startedAt !== 'string' || startedAt.trim() === '') return '';
  const start = new Date(startedAt);
  if (Number.isNaN(start.getTime())) return '';
  const clock = clockFormatter.format(start);
  const startedToday = getGymDateText(start) === getGymDateText(now);
  return startedToday ? clock : `${dayFormatter.format(start)}, ${clock}`;
}
