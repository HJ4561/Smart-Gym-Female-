// Import React helpers.
import { useEffect, useMemo, useRef, useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the API call, the error type, the schema, the helpers and the texts.
import { quickLogSet } from '../api/workouts.api';
import { ApiError } from '../api/httpClient';
import { setLogSchema } from '../schemas/setLog.schema';
import { flattenSets } from '../utils/buildWorkoutModel';
import { machineGuideText } from '../data/member/machineGuide';

// Blank values of the set form.
const EMPTY_VALUES = { weight: '', reps: '', rpe: machineGuideText.logger.defaultRpe };
// Names of the backend fields and the form fields they belong to.
const FIELD_MAP = { weight_kg: 'weight', reps: 'reps', rpe: 'rpe' };

// Read the first message of a field error, which the backend sends as a list of texts.
function readFieldMessage(value) {
  const text = Array.isArray(value) ? value[0] : value;
  return typeof text === 'string' ? text : '';
}

// Own the set logger: the form, the request that saves a set and the sets of the running workout.
export function useSetLogger({ machine, workout, onLogged }) {
  // True while a set is being saved.
  const [submitting, setSubmitting] = useState(false);
  // Message of the last failed save.
  const [errorMessage, setErrorMessage] = useState('');
  // True after a save that made a personal record.
  const [prMessageVisible, setPrMessageVisible] = useState(false);
  // Guard against a second press while a save runs.
  const submittingRef = useRef(false);
  // The selected machine at the moment an answer arrives, so a late answer never marks another machine.
  const machineIdRef = useRef(machine?.id);

  // Create the form with zod validation.
  const form = useForm({
    mode: 'onTouched',
    resolver: zodResolver(setLogSchema),
    defaultValues: EMPTY_VALUES,
  });
  const { reset, setError } = form;

  // Clear the form, the banner and the error when the member picks another machine.
  const machineId = machine?.id;
  useEffect(() => {
    machineIdRef.current = machineId;
    reset(EMPTY_VALUES);
    setErrorMessage('');
    setPrMessageVisible(false);
  }, [machineId, reset]);

  // Every set of the running workout, in the order of its exercises.
  const sets = useMemo(() => flattenSets(workout), [workout]);
  // Number of the next set of the selected exercise inside the workout.
  const loggedForMachine = (workout?.exercises ?? [])
    .filter((exercise) => machine && String(exercise.exerciseId) === String(machine.id))
    .reduce((total, exercise) => total + exercise.sets.length, 0);

  // Save the entered set, show the record banner when needed and let the page reload the workout.
  const onSubmit = form.handleSubmit(async (values) => {
    if (!machine || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setErrorMessage('');
    const savedFor = machine.id;
    try {
      const result = await quickLogSet(machine.id, {
        weightKg: Number(values.weight),
        reps: Number(values.reps),
        rpe: Number(values.rpe),
      });
      if (machineIdRef.current === savedFor) {
        reset(EMPTY_VALUES);
        setPrMessageVisible(result.prAchieved);
      }
      onLogged?.();
    } catch (error) {
      if (error?.name === 'AbortError') return;
      // Field errors of the backend appear on the fields they belong to.
      let shown = false;
      if (error instanceof ApiError) {
        Object.entries(FIELD_MAP).forEach(([backendField, formField]) => {
          const message = readFieldMessage(error.fieldErrors?.[backendField]);
          if (message) {
            setError(formField, { type: 'server', message });
            shown = true;
          }
        });
      }
      // Any other failure shows one message above the list.
      if (!shown) {
        setErrorMessage(error instanceof ApiError && error.detail ? error.detail : machineGuideText.logger.errorMessage);
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  });

  // Expose everything the component needs.
  return { form, onSubmit, submitting, errorMessage, prMessageVisible, sets, nextSetNumber: loggedForMachine + 1 };
}
