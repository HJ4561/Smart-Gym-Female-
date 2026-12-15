// Import the HTTP helpers and the model helpers.
import { apiGet, apiPutJson } from './httpClient';
import { buildTrainerHours, buildWindowsBody } from '../utils/buildWeekWindows';

// Path of the weekly hours endpoint of the coach portal.
const PATH = '/coach/hours/';

// Load the weekly hours and the two booking switches of the signed-in coach.
export async function getCoachHours({ signal } = {}) {
  return buildTrainerHours(await apiGet(PATH, { signal }));
}

// Replace the weekly windows and the two booking switches; the answer has the shape of the GET and is returned as the plain trainer.
// The hourly rate is set by the gym and is never sent.
export async function saveCoachHours(draft) {
  const body = {
    windows: buildWindowsBody(draft.week),
    is_accepting_clients: Boolean(draft.accepting),
    offers_1on1: Boolean(draft.offers1on1),
  };
  return buildTrainerHours(await apiPutJson(PATH, body));
}
