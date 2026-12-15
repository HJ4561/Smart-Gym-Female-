// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getPlans } from '../api/plans.api';

// Load the active membership plans.
export function usePlans() {
  return useApiResource(getPlans);
}
