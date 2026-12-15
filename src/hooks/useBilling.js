// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API call.
import { getBillingPage } from '../api/billing.api';

// Load the data of the payments page and expose its loading and error state.
// reload() starts again with the loading state; refresh() loads again quietly and keeps the old numbers until the new ones arrive.
export function useBilling() {
  // Hold the result of the request together so the three values always change at the same time.
  const [state, setState] = useState({ data: null, error: null, loading: true });
  // Controller of the request that is running, so a newer request can cancel an older one.
  const controllerRef = useRef(null);

  // Run one request; a quiet request never touches the loading state or the data it replaces.
  const run = useCallback((quiet) => {
    // Cancel the request that is still running, if any.
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    // A normal request starts from the loading state.
    if (!quiet) setState({ data: null, error: null, loading: true });
    getBillingPage({ signal: controller.signal })
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => {
        // A cancelled request must not update the state.
        if (error?.name === 'AbortError') return;
        // A failed quiet request keeps the numbers that are already on the screen.
        if (quiet) return;
        setState({ data: null, error, loading: false });
      });
  }, []);

  // Load the data on mount and cancel the request when the page closes; strict mode runs this twice safely.
  useEffect(() => {
    run(false);
    return () => controllerRef.current?.abort();
  }, [run]);

  // Load again with the loading state, used by the retry button.
  const reload = useCallback(() => run(false), [run]);
  // Load again without the loading state, used after a payment.
  const refresh = useCallback(() => run(true), [run]);

  return { ...state, reload, refresh };
}
