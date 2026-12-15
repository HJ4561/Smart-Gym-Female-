// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API call.
import { getMachineVideos } from '../api/machineVideos.api';

// Load the videos of the selected machine.
// The list loads again when the machine changes (the request of the earlier machine is cancelled) and quietly when the page becomes visible again,
// so a video that was bought in another tab unlocks without a visible reload. status is loading, ready or error.
export function useMachineVideos(machineId) {
  // Hold the result together so the values always change at the same time.
  const [state, setState] = useState({ status: 'loading', data: null });
  // Controller of the request that is running, so a newer request cancels the older one.
  const controllerRef = useRef(null);

  // Run one request; a quiet request keeps the data and the status on screen until the answer arrives.
  const run = useCallback(
    (quiet) => {
      controllerRef.current?.abort();
      if (machineId === undefined || machineId === null || machineId === '') {
        setState({ status: 'ready', data: null });
        return;
      }
      const controller = new AbortController();
      controllerRef.current = controller;
      if (!quiet) setState({ status: 'loading', data: null });
      getMachineVideos(machineId, { signal: controller.signal })
        .then((data) => {
          if (!controller.signal.aborted) setState({ status: 'ready', data });
        })
        .catch((error) => {
          if (controller.signal.aborted || error?.name === 'AbortError') return;
          // A failed quiet request keeps what is already shown.
          setState((current) => (quiet && current.status === 'ready' ? current : { status: 'error', data: null }));
        });
    },
    [machineId],
  );

  // Load when the machine changes and cancel the request when the card closes.
  useEffect(() => {
    run(false);
    return () => controllerRef.current?.abort();
  }, [run]);

  // Load again quietly when the page becomes visible after the member returned from a purchase.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') run(true);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [run]);

  // Load again from the loading state, used by the retry button.
  const reload = useCallback(() => run(false), [run]);

  return { ...state, reload };
}
