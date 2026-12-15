// Import the HTTP helpers and the error type.
import { apiGet, apiPostJson, ApiError } from './httpClient';
// Import the mappers that turn backend answers into page models.
import { buildExercise, buildExercises } from '../utils/buildExerciseModel';
import { buildWorkout, buildTemplates, pickActiveWorkout } from '../utils/buildWorkoutModel';
// Import the shared number converter.
import { toNumber } from '../utils/buildDashboardModel';

// Load the exercise library; the optional query narrows it by category, muscle or search text.
export async function getExercises({ signal, query } = {}) {
  const answer = await apiGet('/workouts/exercises/', { signal, query });
  return buildExercises(answer);
}

// Load the exercise that belongs to the QR tag of a machine; an unreadable answer counts as "not found".
export async function getExerciseByQr(tag, { signal } = {}) {
  const answer = await apiGet(`/workouts/exercises/qr/${encodeURIComponent(String(tag).trim())}/`, { signal });
  const exercise = buildExercise(answer);
  if (!exercise) throw new ApiError({ status: 404 });
  return exercise;
}

// Load the public workout templates.
export async function getWorkoutTemplates({ signal } = {}) {
  const answer = await apiGet('/workouts/templates/', { signal });
  return buildTemplates(answer);
}

// Load the workout of the member that is in progress together with its exercises and sets, or null when there is none.
export async function getActiveWorkout({ signal } = {}) {
  const list = await apiGet('/workouts/', { signal });
  const active = pickActiveWorkout(list);
  if (!active) return null;
  const detail = await apiGet(`/workouts/${active.id}/`, { signal });
  return buildWorkout(detail);
}

// Start a new workout with a name and return it.
export async function startWorkout(name, { signal } = {}) {
  const answer = await apiPostJson('/workouts/', { name }, { signal });
  return buildWorkout(answer);
}

// Add an exercise to a workout at a position with a rest time.
export function addWorkoutExercise(workoutId, { exerciseId, order, restSeconds }, { signal } = {}) {
  return apiPostJson(`/workouts/${workoutId}/exercises/`, { exercise_id: exerciseId, order, rest_seconds: restSeconds }, { signal });
}

// Save one set of an exercise; the backend opens a workout automatically when none is in progress.
export async function quickLogSet(exerciseId, { weightKg, reps, rpe }, { signal } = {}) {
  const answer = await apiPostJson(
    `/workouts/exercises/${exerciseId}/quick-log/`,
    { weight_kg: Number(weightKg), reps: Number(reps), rpe: rpe === undefined ? undefined : Number(rpe) },
    { signal },
  );
  const isPr = answer?.is_pr === true;
  return {
    setNumber: toNumber(answer?.set_number),
    isPr,
    prAchieved: answer?.pr_achieved === true || isPr,
  };
}

// Finish a workout and return it with its totals.
export async function completeWorkout(id, { signal } = {}) {
  const answer = await apiPostJson(`/workouts/${id}/complete/`, undefined, { signal });
  return buildWorkout(answer);
}
