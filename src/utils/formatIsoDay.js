// Import the shared date formatter.
import { formatDate } from './formatDate';

// Pattern of the calendar date at the start of a date or date-time text.
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}/;

// Format the calendar day at the start of a date or date-time text such as "2026-11-03T08:31:29Z" as "Nov 03, 2026".
// A missing, non-text or unreadable value gives an empty text.
export function formatIsoDay(value) {
  const day = typeof value === 'string' ? DAY_PATTERN.exec(value)?.[0] : '';
  if (!day) return '';
  const text = formatDate(day);
  return text === 'Invalid Date' ? '' : text;
}
