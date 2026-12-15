// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API call.
import { getNutritionTracker } from '../api/nutrition.api';

// Load the plan, the summary and the meals of today for the right column of the nutrition page.
// reload() shows the loading state again; refresh() loads again in the background and keeps the old numbers until the new ones arrive.
export function useNutritionTracker() {
  // Result of the request: the three values always change at the same time.
  const [state, setState] = useState({ data: null, error: null, loading: true });
  // Controller of the request that is running, so a newer request can cancel an older one.
  const controllerRef = useRef(null);

  // Start a request; a silent request leaves the visible state untouched until it has an answer.
  const run = useCallback((silent) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    if (!silent) setState({ data: null, error: null, loading: true });
    getNutritionTracker({ signal: controller.signal })
      .then((data) => {
        // An answer of a cancelled request is ignored, even when the network layer delivered it.
        if (controller.signal.aborted) return;
        setState({ data, error: null, loading: false });
      })
      .catch((error) => {
        if (controller.signal.aborted || error?.name === 'AbortError') return;
        // A failed silent request keeps the old numbers; only a screen that is still waiting for its first answer shows the failure.
        setState((current) => (silent && !current.loading ? current : { data: null, error, loading: false }));
      });
  }, []);

  // Load on mount and cancel the request when the component unmounts.
  useEffect(() => {
    run(false);
    return () => controllerRef.current?.abort();
  }, [run]);

  // Show the loading state and load again.
  const reload = useCallback(() => run(false), [run]);
  // Load again without touching the loading state or the data until the new answer arrives.
  const refresh = useCallback(() => run(true), [run]);

  return { ...state, reload, refresh };
}
