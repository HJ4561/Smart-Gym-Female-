// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API call, the error type and the texts.
import { checkOutVisit } from '../api/attendance.api';
import { ApiError } from '../api/httpClient';
import { attendanceText } from '../data/member/attendance';

// Own the check-out button: close the open visit and report the result.
export function useAttendanceCheckOut({ onDone } = {}) {
  // True while the request runs.
  const [busy, setBusy] = useState(false);
  // Message of the last failed attempt.
  const [error, setError] = useState('');
  // Guard against a second press while the request runs.
  const busyRef = useRef(false);
  // Latest callback, so the action does not have to change when the page re-renders.
  const onDoneRef = useRef(onDone);

  // Keep the callback reference current.
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  // Close the visit with the given identifier and let the page reload afterwards.
  const checkOut = useCallback(async (id) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError('');
    try {
      await checkOutVisit(id);
      onDoneRef.current?.();
    } catch (failure) {
      setError(failure instanceof ApiError && failure.detail ? failure.detail : attendanceText.header.checkOutError);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, []);

  // Expose the state and the action.
  return { checkOut, busy, error };
}
