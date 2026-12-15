// Import React helpers.
import { useEffect, useState } from 'react';

// Count the seconds that have passed since a check-in started.
// "startedAt" is an ISO time; a missing or unreadable time gives 0, a time in the future never gives a negative number, and the timer only runs while a start time is set.
export function useCheckInClock(startedAt) {
  // Start of the session in milliseconds, or null when there is no readable start time.
  const startMs = startedAt ? Date.parse(startedAt) : Number.NaN;
  const hasStart = Number.isFinite(startMs);
  // Current moment, refreshed every second while the session runs.
  const [now, setNow] = useState(() => Date.now());

  // Tick every second while a start time is set and stop the timer when the start changes or the page closes.
  useEffect(() => {
    if (!hasStart) return undefined;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [hasStart, startMs]);

  return hasStart ? Math.max(0, Math.floor((now - startMs) / 1000)) : 0;
}
