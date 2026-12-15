// Import the HTTP helper.
import { apiGet } from './httpClient';

// Load the verified coaches shown on the public website; this is separate from the member area trainer data.
export function getPublicTrainers({ signal } = {}) {
  // Ask only for coaches that the gym has verified.
  return apiGet('/public/trainers/', { query: { verified: 'true' }, signal });
}
