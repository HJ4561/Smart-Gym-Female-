// Import the API call and the shared hook.
import { getCoachEarnings } from '../api/coachEarnings.api';
import { useRefreshableResource } from './useRefreshableResource';

// Load the earnings of the coach; the resource exposes the data, the loading flag, the error and a reload function.
export function useCoachEarnings() {
  return useRefreshableResource(getCoachEarnings);
}
