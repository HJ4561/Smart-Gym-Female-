// Import React helpers and the router helper.
import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
// Import the API calls, the error type, the texts and the route constants.
import { addWorkoutExercise, completeWorkout, startWorkout } from '../api/workouts.api';
import { ApiError } from '../api/httpClient';
import { dashboardText } from '../data/member/dashboard';
import { MEMBER_ROUTES } from '../constants/routes';
import { t as tr } from '../i18n/translate';

// Own the actions of the session starter card: start a blank workout, start one from a template and finish the one in progress.
export function useSessionStarter({ onChanged } = {}) {
  // Router function used to open the machine guide after a start.
  const navigate = useNavigate();
  // True while any action runs, and true while the finish action runs.
  const [busy, setBusy] = useState(false);
  const [finishing, setFinishing] = useState(false);
  // Message of the last failed action.
  const [error, setError] = useState('');
  // Guard against a second press while an action runs.
  const busyRef = useRef(false);

  // Run one action exclusively: a second press is ignored and a failure becomes a message.
  const run = useCallback(async (action, markFinishing = false) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setFinishing(markFinishing);
    setError('');
    try {
      await action();
    } catch (failure) {
      setError(failure instanceof ApiError && failure.detail ? failure.detail : dashboardText.session.errorMessage);
    } finally {
      busyRef.current = false;
      setBusy(false);
      setFinishing(false);
    }
  }, []);

  // Start an empty workout and open the machine guide.
  const startBlank = useCallback(
    () =>
      run(async () => {
        const workout = await startWorkout(dashboardText.session.defaultName);
        if (!workout) throw new Error(tr('The workout could not be read.'));
        navigate(MEMBER_ROUTES.MACHINE_GUIDE);
      }),
    [run, navigate],
  );

  // Start a workout that carries the exercises of a template; an exercise that cannot be added is skipped.
  const startFromTemplate = useCallback(
    (template) =>
      run(async () => {
        const workout = await startWorkout(template.name);
        if (!workout) throw new Error(tr('The workout could not be read.'));
        // The exercises are added one after another so they keep the order of the template.
        for (const exercise of template.exercises) {
          try {
            await addWorkoutExercise(workout.id, exercise);
          } catch {
            // The workout already exists, so a failed exercise is left out and the next one is tried.
          }
        }
        navigate(MEMBER_ROUTES.MACHINE_GUIDE);
      }),
    [run, navigate],
  );

  // Finish the workout in progress and let the page reload.
  const finish = useCallback(
    (workoutId) =>
      run(async () => {
        await completeWorkout(workoutId);
        onChanged?.();
      }, true),
    [run, onChanged],
  );

  // Expose the state and the actions.
  return { busy, error, startBlank, startFromTemplate, finish, finishing };
}
