// Format an ISO date string as a short readable date (for example "Oct 14, 2024").
export function formatDate(isoDate) {
  // Parse the date at noon to avoid timezone shifts changing the day.
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}
