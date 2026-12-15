// Format a Date as "YYYY-MM-DD" in the local time zone (the format of date inputs).
export function toIsoDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// Read a "YYYY-MM-DD" text as a local Date at noon, which stays on the same day in every time zone.
export function parseIsoDate(iso) {
  return new Date(`${iso}T12:00:00`);
}

// Format an ISO date as "01 Oct 2026".
export function formatReportDate(iso) {
  return parseIsoDate(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Calculate the first and last day of a period preset: "month", "last-month", "30-days" or "year". "today" is the day the report is made.
export function getPresetRange(presetId, today = new Date()) {
  const year = today.getFullYear();
  const month = today.getMonth();
  if (presetId === 'last-month') return { from: toIsoDate(new Date(year, month - 1, 1)), to: toIsoDate(new Date(year, month, 0)) };
  if (presetId === '30-days') return { from: toIsoDate(new Date(year, month, today.getDate() - 29)), to: toIsoDate(today) };
  if (presetId === 'year') return { from: toIsoDate(new Date(year, 0, 1)), to: toIsoDate(today) };
  return { from: toIsoDate(new Date(year, month, 1)), to: toIsoDate(today) };
}
