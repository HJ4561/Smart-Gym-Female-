// Import the HTTP helper.
import { apiGet } from './httpClient';

// Request a fresh signed pass token for the signed-in member; the answer is returned as it is and is checked by the caller.
export function getMemberPass({ signal } = {}) {
  return apiGet('/members/pass/', { signal });
}
