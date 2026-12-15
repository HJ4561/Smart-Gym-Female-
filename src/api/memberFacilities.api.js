// Import the HTTP helper.
import { apiGet } from './httpClient';

// Load the bookable facilities of the signed-in member with the ownership and the add-on price of each.
// The backend sends a plain list; a list wrapped in a "results" key is accepted too, and anything else counts as an empty list.
export async function getMemberFacilities({ signal } = {}) {
  const answer = await apiGet('/members/facilities/', { signal });
  if (Array.isArray(answer)) return answer;
  if (answer && Array.isArray(answer.results)) return answer.results;
  return [];
}
