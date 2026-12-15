// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getMemberProfile } from '../api/profile.api';

// Load the biometrics, scan, history, records and pass of the member.
export function useProfile() {
  return useApiResource(getMemberProfile);
}
