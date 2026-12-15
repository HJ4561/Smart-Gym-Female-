// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the helper that turns a failed request into a sentence and field messages.
import { describeApiError } from '../utils/describeApiError';

// State of a mutation that is not running and has no error.
const IDLE = { busy: false, error: '', fieldErrors: {} };

// Run one write request at a time for a form, a confirm step or a row action and expose its busy flag and its refusal.
export function useAdminMutation() {
  // Busy flag, sentence of the last refusal and the messages of single fields.
  const [state, setState] = useState(IDLE);
  // True while a request runs; it blocks a second press before the next render.
  const runningRef = useRef(false);
  // Whether the component is still mounted, so a late answer never changes the state.
  const mountedRef = useRef(true);

  // Track the mounted flag for the whole lifetime of the component.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Run the request function once at a time; the result tells whether it succeeded and carries the value or the refusal sentence.
  const run = useCallback(async (request) => {
    // A second call while one is running is ignored at once.
    if (runningRef.current) return { ok: false };
    runningRef.current = true;
    if (mountedRef.current) setState({ busy: true, error: '', fieldErrors: {} });
    try {
      const value = await request();
      if (mountedRef.current) setState(IDLE);
      return { ok: true, value };
    } catch (failure) {
      // A cancelled request changes nothing.
      if (failure?.name === 'AbortError') {
        if (mountedRef.current) setState(IDLE);
        return { ok: false };
      }
      const described = describeApiError(failure);
      if (mountedRef.current) setState({ busy: false, ...described });
      return { ok: false, ...described };
    } finally {
      runningRef.current = false;
    }
  }, []);

  // Forget the last refusal, for example when another panel opens.
  const reset = useCallback(() => setState(IDLE), []);

  return { run, reset, busy: state.busy, error: state.error, fieldErrors: state.fieldErrors };
}
