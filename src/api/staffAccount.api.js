// Import the HTTP helper.
import { apiGet } from './httpClient';

// Load the signed-in staff user; the answer lists the front-desk modules of a receptionist.
export function getStaffAccount({ signal } = {}) {
  return apiGet('/auth/me/', { signal });
}
