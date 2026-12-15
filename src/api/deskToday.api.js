// Import the HTTP helper and the model builder.
import { apiGet } from './httpClient';
import { buildDeskTodayModel } from '../utils/buildDeskTodayModel';

// Load the counters of the day for the front desk; only the counters of the modules the receptionist may use are returned.
export async function getDeskToday({ signal } = {}) {
  return buildDeskTodayModel(await apiGet('/admin/desk/today/', { signal }));
}
