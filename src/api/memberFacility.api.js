// Import the HTTP helper and the mapper that shapes the answer.
import { apiGet } from './httpClient';
import { buildFacilityModel } from '../utils/buildFacilityModel';

// Load the live status of the gym floor: occupancy, peak hours and capacity.
export async function getFacilityStatus({ signal } = {}) {
  // Ask the backend for the current load of the floor.
  const answer = await apiGet('/dashboard/occupancy/', { signal });
  // Convert the answer into the model used by the member shell.
  return buildFacilityModel(answer);
}
