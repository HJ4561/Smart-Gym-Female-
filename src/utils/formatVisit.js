// Number of minutes in one hour.
const MINUTES_PER_HOUR = 60;

// Format the length of a session in hours and minutes (for example 75 -> "1h 15m" and 55 -> "55m").
export function formatDurationMinutes(totalMinutes) {
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR);
  const minutes = totalMinutes % MINUTES_PER_HOUR;
  if (hours === 0) return `${minutes}m`;
  return minutes === 0 ? `${hours}h` : `${hours}h ${String(minutes).padStart(2, '0')}m`;
}

// Format a number of seconds as the digital clock of a session ("00:00:00").
export function formatSessionClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
}
