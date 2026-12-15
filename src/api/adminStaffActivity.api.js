// Import the HTTP helper and the model builder.
import { apiGet } from './httpClient';
import { buildStaffActivity } from '../utils/buildStaffActivityModel';

// Load one page of the log of staff changes; the backend applies the person, role, area, day range and search, and empty filters are left out of the address.
export async function getStaffActivity({ actor, role, area, from, to, q, page, signal } = {}) {
  return buildStaffActivity(await apiGet('/admin/staff-activity/', { query: { actor, role, area, from, to, q: q || undefined, page: page > 1 ? page : undefined }, signal }));
}
