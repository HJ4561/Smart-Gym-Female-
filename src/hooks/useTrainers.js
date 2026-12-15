// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getTrainers } from '../api/trainers.api';

// Load the coaches of the booking directory.
export function useTrainers() {
  return useApiResource(getTrainers);
}
