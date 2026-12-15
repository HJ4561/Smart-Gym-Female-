// Import the HTTP helper.
import { apiGet } from './httpClient';

// Load the active membership plans shown on the pricing sections.
export function getPlans({ signal } = {}) {
  return apiGet('/public/plans/', { signal });
}
