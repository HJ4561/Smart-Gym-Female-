// Import the time zone of the gym.
import { GYM_TIME_ZONE } from '../constants/gymTime';

// Formatter that reads the short weekday name on the clock of the gym.
const weekdayFormatter = new Intl.DateTimeFormat('en-US', { timeZone: GYM_TIME_ZONE, weekday: 'short' });
// Position of every short weekday name, Monday first (the position the backend uses for day_of_week).
const WEEKDAY_INDEX = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

// Return the weekday of a moment on the clock of the gym: 0 is Monday and 6 is Sunday.
// The result does not depend on the time zone of the device, and an unreadable date gives 0.
export function getGymWeekdayIndex(date = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return 0;
  return WEEKDAY_INDEX[weekdayFormatter.format(date)] ?? 0;
}
