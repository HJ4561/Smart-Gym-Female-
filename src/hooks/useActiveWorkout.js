// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API calls, the error type and the texts.
import { getActiveWorkout, completeWorkout } from '../api/workouts.api';
import { ApiError } from '../api/httpClient';
import { machineGuideText } from '../data/member/machineGuide';

// Own the workout of the member that is in progress: loading it, reloading it after a set and finishing it.
export function useActiveWorkout() {
  // Workout, loading flag and error of the latest load.
  const [state, setState] = useState({ workout: null, loading: true, error: null });
  // State of the finish action: running flag, error text and the finished workout with its totals.
  const [finishState, setFinishState] = useState({ finishing: false, finishError: '', finished: null });
  // Controller of the request that is running, so a newer request cancels an older one.
  const controllerRef = useRef(null);
  // Latest workout, read by the finish action without waiting for a new render.
  const workoutRef = useRef(null);
  // Guard against a second press while the finish request runs.
  const finishingRef = useRef(false);

  // Keep the reference in step with the state.
  useEffect(() => {
    workoutRef.current = state.workout;
  }, [state.workout]);

  // Load the workout; a cancelled request never touches the state.
  const load = useCallback(() => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    getActiveWorkout({ signal: controller.signal })
      .then((workout) => setState({ workout, loading: false, error: null }))
      .catch((error) => {
        if (error?.name === 'AbortError') return;
        // A failed load keeps whatever workout is already known and reports the error.
        setState((current) => ({ workout: current.workout, loading: false, error }));
      });
  }, []);

  // Load on mount and cancel the request when the page is left; the second run of strict mode starts a fresh request.
  useEffect(() => {
    load();
    return () => controllerRef.current?.abort();
  }, [load]);

  // Load again without showing the loading state, so the lists do not flicker; a new set also clears the summary of the finished workout.
  const reload = useCallback(() => {
    setFinishState((current) => (current.finished ? { ...current, finished: null } : current));
    load();
  }, [load]);

  // Complete the workout, show its totals once and forget it.
  const finish = useCallback(async () => {
    const current = workoutRef.current;
    if (!current || finishingRef.current) return;
    finishingRef.current = true;
    setFinishState((state_) => ({ ...state_, finishing: true, finishError: '' }));
    try {
      const finished = await completeWorkout(current.id);
      // A reload that is still running would bring the old workout back, so it is cancelled first.
      controllerRef.current?.abort();
      setState((state_) => ({ ...state_, workout: null }));
      setFinishState({ finishing: false, finishError: '', finished });
    } catch (error) {
      const message = error instanceof ApiError && error.detail ? error.detail : machineGuideText.logger.finishError;
      setFinishState((state_) => ({ ...state_, finishing: false, finishError: message }));
    } finally {
      finishingRef.current = false;
    }
  }, []);

  // Expose the state and the actions.
  return {
    workout: state.workout,
    loading: state.loading,
    error: state.error,
    reload,
    finish,
    finishing: finishState.finishing,
    finishError: finishState.finishError,
    finished: finishState.finished,
  };
}
