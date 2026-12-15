// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getPlans } from '../api/nutrition.api';

// Plans used while the list is loading or after a failure; one shared array keeps renders stable.
const NO_PLANS = [];

// Load every plan of the member. The list only adds information to the page, so a failure is ignored and reads as an empty list.
export function useMyPlans() {
  const { data, loading, error } = useApiResource(getPlans);
  return { status: loading ? 'loading' : error ? 'error' : 'ready', plans: data ?? NO_PLANS };
}
