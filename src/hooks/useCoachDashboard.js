// Import the API call and the shared loader.
import { getCoachDashboard } from '../api/coachDashboard.api';
import { useRefreshableResource } from './useRefreshableResource';

// Load the dashboard of the coach and expose it with its loading and error state; "reload" starts the request again.
export function useCoachDashboard() {
  // Request the dashboard from the API layer.
  const { data, loading, error, reload } = useRefreshableResource(getCoachDashboard);
  return { data, loading, error, reload };
}
