// Import the workout calls; the machine guide shows the exercise library.
import { getExercises, getExerciseByQr } from './workouts.api';

// Load the machines of the guide, which are the exercises of the library.
export async function getMachines({ signal } = {}) {
  const machines = await getExercises({ signal });
  return { machines };
}

// Find the machine that carries a QR tag.
export function findMachineByTag(tag, { signal } = {}) {
  return getExerciseByQr(tag, { signal });
}
