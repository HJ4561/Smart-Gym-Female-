// Import React helpers.
import { useCallback, useEffect, useState } from 'react';
// Import the API call.
import { getTrainerSlots } from '../api/trainers.api';

// A date must look like YYYY-MM-DD before it is sent to the backend.
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Load the free slots of one coach on one day.
// A new date cancels the previous request and the slots of the old date are never shown for the new one; an empty or unreadable date loads nothing.
export function useTrainerSlots(trainerId, date) {
  // Result of the last request together with the request it belongs to.
  const [result, setResult] = useState({ key: '', data: null, error: null });
  // Counter that is increased to load the slots again.
  const [attempt, setAttempt] = useState(0);
  const valid = DATE_PATTERN.test(date ?? '');
  // The key identifies the request that the current inputs ask for.
  const key = `${trainerId}|${date}|${attempt}`;

  // Request the slots whenever the coach, the date or the attempt change.
  useEffect(() => {
    if (!valid) return undefined;
    const controller = new AbortController();
    getTrainerSlots(trainerId, date, { signal: controller.signal })
      .then((data) => setResult({ key, data, error: null }))
      .catch((error) => {
        // A cancelled request must not update the state.
        if (error?.name === 'AbortError') return;
        setResult({ key, data: null, error });
      });
    return () => controller.abort();
  }, [trainerId, date, valid, key]);

  // Load the slots again.
  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  // Only a result that belongs to the current inputs is shown.
  const current = valid && result.key === key;
  const data = current ? result.data : null;
  const error = current ? result.error : null;
  return { data, error, loading: valid && !data && !error, reload };
}
