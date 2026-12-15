// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getWorkoutTemplates } from '../api/workouts.api';

// Number of templates offered as quick launch buttons.
const TEMPLATE_LIMIT = 2;

// Load the workout templates and return the first ones; a failed request leaves the list empty, so the buttons are simply hidden.
export function useWorkoutTemplates() {
  const { data } = useApiResource(getWorkoutTemplates);
  return { templates: Array.isArray(data) ? data.slice(0, TEMPLATE_LIMIT) : [] };
}
