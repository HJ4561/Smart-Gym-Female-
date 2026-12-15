// Format an ISO date and time as a short readable moment in the viewer's time zone, for example "26 Nov 2026, 11:43"; an unreadable value gives an empty text.
export function formatMoment(value) {
  if (typeof value !== 'string' || value === '') return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
}
