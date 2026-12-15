// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';

// Load a resource from the API like useApiResource and add a quiet refresh that keeps the current data on screen while the new answer is on its way.
// The fetcher must be a stable function (declared in the api folder); params are serialised so an inline object does not retrigger the request.
export function useRefreshableResource(fetcher, params = {}) {
  // Hold the result of the request together so the three values always change at the same time.
  const [state, setState] = useState({ data: null, error: null, loading: true });
  // Controller of the request that is currently running; a newer request cancels it.
  const controllerRef = useRef(null);
  // Serialise the params once so they can be compared by value.
  const paramsKey = JSON.stringify(params);

  // Start a request; a quiet request keeps the data and the loading flag as they are until the answer arrives.
  const run = useCallback(
    (quiet) => {
      // A newer request always replaces the older one, so the older one is cancelled first.
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      if (!quiet) setState({ data: null, error: null, loading: true });

      fetcher({ ...JSON.parse(paramsKey), signal: controller.signal })
        .then((data) => {
          // A cancelled request must never touch the state.
          if (controller.signal.aborted) return;
          setState({ data, error: null, loading: false });
        })
        .catch((error) => {
          if (controller.signal.aborted || error?.name === 'AbortError') return;
          // A failed quiet request keeps the old data, unless nothing has been loaded yet.
          setState((current) => (quiet && !current.loading ? current : { data: null, error, loading: false }));
        });
    },
    [fetcher, paramsKey],
  );

  // Load when the hook mounts or when the fetcher or the params change, and cancel the request on unmount.
  useEffect(() => {
    run(false);
    return () => controllerRef.current?.abort();
  }, [run]);

  // Start again from the loading state, for example behind a retry button.
  const reload = useCallback(() => run(false), [run]);
  // Load again without a loading state.
  const refresh = useCallback(() => run(true), [run]);

  return { ...state, reload, refresh };
}
