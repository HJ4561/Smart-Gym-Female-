// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getMemberDashboard } from '../api/memberDashboard.api';

// Load the data of the member dashboard.
export function useMemberDashboard() {
  return useApiResource(getMemberDashboard);
}
