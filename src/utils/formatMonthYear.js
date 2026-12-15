// Format an ISO calendar date as the month and the year, for example "October 2026".
export function formatMonthYear(isoDate) {
  // Add a time of day so the date is read in the local time zone and never shifts to the previous day.
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
