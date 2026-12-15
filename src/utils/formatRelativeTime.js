import { t as tr } from '../i18n/translate';
// Number of minutes in one hour and in one day.
const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 1440;

// Format a clock time such as "18:20" from a Date.
function formatClock(date) {
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

// Turn "minutes ago" into a short readable label such as "12m ago", "3h ago", "Yesterday at 18:20" or "2 days ago".
export function formatRelativeTime(minutesAgo, now = new Date()) {
  // Very recent events are shown in minutes.
  if (minutesAgo < MINUTES_PER_HOUR) return tr(`${Math.max(1, Math.round(minutesAgo))}m ago`);
  // Events of the same day are shown in whole hours.
  if (minutesAgo < MINUTES_PER_DAY) return tr(`${Math.floor(minutesAgo / MINUTES_PER_HOUR)}h ago`);
  // Work out the moment of the event to know the calendar day it belongs to.
  const moment = new Date(now.getTime() - minutesAgo * 60000);
  // Compare midnight to midnight so "yesterday" means the previous calendar day.
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfEvent = new Date(moment.getFullYear(), moment.getMonth(), moment.getDate());
  const dayGap = Math.round((startOfToday - startOfEvent) / (MINUTES_PER_DAY * 60000));
  // Yesterday also shows the clock time of the event.
  if (dayGap <= 1) return tr(`Yesterday at ${formatClock(moment)}`);
  // Older events are shown in whole days.
  return tr(`${dayGap} days ago`);
}
