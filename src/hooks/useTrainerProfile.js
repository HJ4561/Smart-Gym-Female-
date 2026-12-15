// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getTrainerById } from '../api/trainers.api';

// Load one coach for the profile page; a missing coach arrives as an error with status 404.
export function useTrainerProfile(id) {
  return useApiResource(getTrainerById, { id });
}
