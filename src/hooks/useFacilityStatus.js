// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API call.
import { getFacilityStatus } from '../api/memberFacility.api';

// Time between two automatic refreshes of the occupancy, in milliseconds.
const REFRESH_INTERVAL_MS = 60000;

// Load the live status of the gym floor and keep it fresh while the browser tab is visible.
// The returned object keeps the shape { data, error, loading, reload }.
export function useFacilityStatus() {
  // Hold the three values together so they always change at the same time.
  // The data stays null until the first request succeeds, and loading is true only before the first answer.
  const [state, setState] = useState({ data: null, error: null, loading: true });
  // Controller of the request that is running right now; null while nothing is running.
  const controllerRef = useRef(null);
  // Moment of the last successful answer, as a timestamp in milliseconds; zero while there was none.
  const lastSuccessRef = useRef(0);

  // Run one request unless another one is still running.
  const runRequest = useCallback(async () => {
    // Two requests must never overlap.
    if (controllerRef.current) return;

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const data = await getFacilityStatus({ signal: controller.signal });
      // A cancelled request must not change the state.
      if (controller.signal.aborted) return;
      lastSuccessRef.current = Date.now();
      setState({ data, error: null, loading: false });
    } catch (error) {
      // A cancelled request must not change the state.
      if (controller.signal.aborted || error?.name === 'AbortError') return;
      // A failed refresh keeps the last known numbers; only a missing first answer is reported as an error.
      setState((previous) => (previous.data ? previous : { data: null, error, loading: false }));
    } finally {
      // Free the slot only when it still belongs to this request.
      if (controllerRef.current === controller) controllerRef.current = null;
    }
  }, []);

  // Start the first request and keep the data fresh while the tab is visible.
  useEffect(() => {
    runRequest();

    // Refresh on a fixed interval, but only while the tab is visible.
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') runRequest();
    }, REFRESH_INTERVAL_MS);

    // Refresh once when the tab becomes visible again after the last answer has grown old.
    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastSuccessRef.current > REFRESH_INTERVAL_MS) runRequest();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Stop the interval and the listener, and cancel the running request, when the layout unmounts.
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, [runRequest]);

  // Expose the state together with a function that runs one request immediately.
  return { ...state, reload: runRequest };
}
