// Import React helpers.
import { useCallback, useEffect, useState } from 'react';

// Load a resource from the API and expose its loading, error and data state.
// The fetcher must be a stable function (declared in the api folder); params are serialised so an inline object does not retrigger the request.
export function useApiResource(fetcher, params = {}) {
  // Hold the result of the request together so the three values always change at the same time.
  const [state, setState] = useState({ data: null, error: null, loading: true });
  // Counter that is increased to run the request again.
  const [attempt, setAttempt] = useState(0);
  // Serialise the params once so they can be compared by value.
  const paramsKey = JSON.stringify(params);

  // Run the request whenever the fetcher, the params or the attempt change.
  useEffect(() => {
    // Cancel the request when the component unmounts or the params change.
    const controller = new AbortController();
    setState({ data: null, error: null, loading: true });
    fetcher({ ...JSON.parse(paramsKey), signal: controller.signal })
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => {
        // A cancelled request must not update the state.
        if (error?.name === 'AbortError') return;
        setState({ data: null, error, loading: false });
      });
    return () => controller.abort();
  }, [fetcher, paramsKey, attempt]);

  // Allow the interface to offer a retry button.
  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  return { ...state, reload };
}
