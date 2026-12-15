// Import React helpers.
import { useEffect, useState } from "react";

// Count down the whole seconds that are left until a point in time; null while there is nothing to count.
// The value is recalculated from the clock on every tick, so a slow or paused timer never makes it drift.
export function useSecondsLeft(targetTime, enabled = true) {
  // Current time, refreshed once per second while a countdown runs.
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled || !targetTime) return undefined;
    // Catch up at once, then tick every second.
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [targetTime, enabled]);

  if (!enabled || !targetTime) return null;
  return Math.max(0, Math.ceil((targetTime - now) / 1000));
}
