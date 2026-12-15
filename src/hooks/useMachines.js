// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getMachines } from '../api/machines.api';

// Load the machine catalogue.
export function useMachines() {
  return useApiResource(getMachines);
}
