// Import the HTTP helper and the model builder.
import { apiGet } from './httpClient';
import { buildCoachDashboard } from '../utils/buildCoachDashboardModel';

// Load the dashboard of the signed-in coach and return it as the plain dashboard of the screen.
export async function getCoachDashboard({ signal } = {}) {
  return buildCoachDashboard(await apiGet('/coach/dashboard/', { signal }));
}
