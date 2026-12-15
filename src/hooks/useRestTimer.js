// Import React helpers.
import { useCallback, useEffect, useState } from 'react';

// Own a rest timer that counts down, can be paused, reset and extended.
export function useRestTimer(defaultSeconds) {
  // Seconds that are left.
  const [remaining, setRemaining] = useState(defaultSeconds);
  // Length of the current rest, used to draw the progress ring.
  const [total, setTotal] = useState(defaultSeconds);
  // Whether the countdown is running.
  const [running, setRunning] = useState(false);

  // Tick once per second while the timer is running.
  useEffect(() => {
    if (!running) return undefined;
    const interval = window.setInterval(() => {
      setRemaining((value) => Math.max(0, value - 1));
    }, 1000);
    // Stop ticking when the timer pauses or the component unmounts.
    return () => window.clearInterval(interval);
  }, [running]);

  // Stop the countdown when it reaches zero.
  useEffect(() => {
    if (running && remaining === 0) setRunning(false);
  }, [running, remaining]);

  // Start the countdown, beginning again from the full length when the last rest has finished.
  const start = useCallback(() => {
    if (remaining === 0) setRemaining(total);
    setRunning(true);
  }, [remaining, total]);

  // Pause the countdown without losing the remaining time.
  const pause = useCallback(() => setRunning(false), []);

  // Stop the countdown and return to the default length.
  const reset = useCallback(() => {
    setRunning(false);
    setTotal(defaultSeconds);
    setRemaining(defaultSeconds);
  }, [defaultSeconds]);

  // Begin a fresh rest of the given length and start counting at once; an unusable length falls back to the default length.
  const restart = useCallback(
    (seconds) => {
      const length = Number.isInteger(seconds) && seconds > 0 ? seconds : defaultSeconds;
      setTotal(length);
      setRemaining(length);
      setRunning(true);
    },
    [defaultSeconds],
  );

  // Add seconds to the rest; the ring length grows when the new time is longer than the original one.
  const extend = useCallback(
    (seconds) => {
      // Work out the new remaining time from the current one.
      const next = remaining + seconds;
      setRemaining(next);
      // Keep the ring full at its maximum when the rest becomes longer than the original length.
      setTotal((current) => Math.max(current, next));
    },
    [remaining],
  );

  // Expose the state, the share of time that is left and the actions.
  return {
    remaining,
    total,
    running,
    finished: remaining === 0,
    progress: total > 0 ? remaining / total : 0,
    start,
    pause,
    reset,
    restart,
    extend,
  };
}
