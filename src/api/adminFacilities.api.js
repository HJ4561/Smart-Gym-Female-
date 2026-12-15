// Import the HTTP helpers and the model builders.
import { apiGet, apiPatchJson } from './httpClient';
import { buildAdminFacility, buildFacilityBoard } from '../utils/buildAdminFacilityModel';

// Base path of the facility pricing endpoints of the admin console.
const BASE = '/admin/facility-pricing';

// Load the summary and the facilities of the board, narrowed by the search text and by "show" ("bookable", "not_bookable", "hidden" or "visible"); an empty filter is not sent.
// The summary always covers every facility.
export async function getAdminFacilities({ q, show, signal } = {}) {
  return buildFacilityBoard(await apiGet(`${BASE}/`, { query: { q: q || undefined, show: show || undefined }, signal }));
}

// Change a facility with the body of changed fields and return the facility built from the answer; the answer carries no summary.
export async function updateAdminFacility({ id, changes }) {
  return buildAdminFacility(await apiPatchJson(`${BASE}/${encodeURIComponent(id)}/`, changes));
}
