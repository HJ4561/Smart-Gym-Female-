// Import the shared number converter.
import { toNumber } from './buildDashboardModel';

// Rest time, in seconds, used when a template exercise has none.
const DEFAULT_REST_SECONDS = 90;
// Name used for a workout that has none.
const DEFAULT_WORKOUT_NAME = 'Workout';

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Convert one logged set of the backend; the effort is null when the backend sends none.
function buildSet(raw, index) {
  const source = isPlainObject(raw) ? raw : {};
  return {
    id: source.id ?? `set-${index}`,
    setNumber: toNumber(source.set_number),
    reps: toNumber(source.reps),
    weightKg: toNumber(source.weight_kg),
    rpe: toNumber(source.rpe, null),
    isPr: source.is_pr === true,
  };
}

// Convert one exercise of a workout together with its sets, sorted by set number.
function buildWorkoutExercise(raw, index) {
  const source = isPlainObject(raw) ? raw : {};
  const exercise = isPlainObject(source.exercise) ? source.exercise : {};
  const sets = (Array.isArray(source.sets) ? source.sets : []).map(buildSet).sort((first, second) => first.setNumber - second.setNumber);
  return {
    id: source.id ?? `exercise-${index}`,
    exerciseId: exercise.id ?? null,
    name: toText(exercise.name),
    sets,
  };
}

// Convert a workout of the backend into the model used by the machine guide and the dashboard; returns null without an id.
export function buildWorkout(raw) {
  if (!isPlainObject(raw) || raw.id === undefined || raw.id === null || raw.id === '') return null;
  return {
    id: raw.id,
    name: toText(raw.name) || DEFAULT_WORKOUT_NAME,
    status: toText(raw.status).toLowerCase(),
    startedAt: typeof raw.started_at === 'string' ? raw.started_at : '',
    totalSets: toNumber(raw.total_sets),
    totalExercises: toNumber(raw.total_exercises),
    totalReps: toNumber(raw.total_reps),
    tonnageKg: toNumber(raw.total_tonnage_kg),
    exercises: (Array.isArray(raw.exercises) ? raw.exercises : []).map(buildWorkoutExercise),
  };
}

// List every set of a workout in one list, in the order of the exercises; each entry carries a unique key.
export function flattenSets(workout) {
  if (!workout || !Array.isArray(workout.exercises)) return [];
  return workout.exercises.flatMap((exercise) =>
    (exercise.sets ?? []).map((set) => ({
      key: `${exercise.id}-${set.id}`,
      exerciseId: exercise.exerciseId,
      exerciseName: exercise.name,
      setNumber: set.setNumber,
      reps: set.reps,
      weightKg: set.weightKg,
      rpe: set.rpe,
      isPr: set.isPr,
    })),
  );
}

// Convert the workout templates of the backend; templates without a name are dropped and exercises without an exercise id are skipped.
export function buildTemplates(list) {
  if (!Array.isArray(list)) return [];
  return list.flatMap((item) => {
    if (!isPlainObject(item)) return [];
    const name = toText(item.name);
    if (!name) return [];

    const exercises = (Array.isArray(item.exercises) ? item.exercises : [])
      .map((entry, index) => ({
        exerciseId: isPlainObject(entry) && isPlainObject(entry.exercise) ? (entry.exercise.id ?? null) : null,
        order: toNumber(entry?.order, index + 1),
        restSeconds: toNumber(entry?.rest_seconds, DEFAULT_REST_SECONDS),
      }))
      .filter((entry) => entry.exerciseId !== null)
      .sort((first, second) => first.order - second.order);

    return [{ id: item.id ?? name, name, exercises }];
  });
}

// Pick the workout that is in progress from the list of the backend; when there are several, the newest start wins.
export function pickActiveWorkout(list) {
  if (!Array.isArray(list)) return null;
  let best = null;
  let bestTime = -Infinity;
  list.forEach((item) => {
    if (!isPlainObject(item) || toText(item.status).toLowerCase() !== 'in_progress') return;
    const parsed = typeof item.started_at === 'string' ? Date.parse(item.started_at) : NaN;
    const time = Number.isNaN(parsed) ? -Infinity : parsed;
    // The first candidate is always taken, later ones only when they started more recently.
    if (best === null || time > bestTime) {
      best = item;
      bestTime = time;
    }
  });
  return best;
}
