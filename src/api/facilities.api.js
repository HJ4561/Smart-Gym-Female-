// Import the HTTP helper.
import { apiGet } from './httpClient';

// Load the active facilities of the website collection in display order; the request needs no token.
export function getFacilities({ signal } = {}) {
  // Read the public facilities collection.
  return apiGet('/public/collections/facilities/', { signal });
}
