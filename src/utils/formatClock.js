// Format a number of seconds as minutes and seconds for the rest timer (for example 90 -> "1:30").
export function formatTimerClock(totalSeconds) {
  // Never show negative values.
  const safe = Math.max(0, Math.round(totalSeconds));
  // Split the total into whole minutes and the remaining seconds.
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  // Seconds always use two digits so the clock keeps a steady width.
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
