// Import the HTTP helper.
import { apiGet } from './httpClient';

// Load the membership of the signed-in member; a 404 means that the member has no plan yet and is left to the caller.
export function getMyMembership({ signal } = {}) {
  return apiGet('/members/membership/', { signal });
}
