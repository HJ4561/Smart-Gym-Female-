// Import the HTTP helpers and the model helpers.
import { apiGet, apiPutJson } from './httpClient';
import { buildTrainerHours, buildWindowsBody } from '../utils/buildWeekWindows';

// Base path of the trainer hours endpoints of the admin console.
const BASE = '/admin/trainer-hours';

// Read a list answer: a plain list, or an object that holds the list in "results".
const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);

// Load the weekly hours of the trainers, narrowed by the search text (name, email or title) and by "true" or "false" for trainers who take clients; an empty filter is not sent.
export async function getAdminTrainerHours({ q, accepting, signal } = {}) {
  const raw = await apiGet(`${BASE}/`, { query: { q: q || undefined, accepting: accepting || undefined }, signal });
  return toList(raw).map(buildTrainerHours);
}

// Replace the weekly windows and the rate of a trainer; the answer has the shape of a list item and is returned as a trainer.
export async function saveAdminTrainerHours({ id, values }) {
  const body = { hourly_rate: values.hourlyRate, is_accepting_clients: values.accepting, offers_1on1: values.offers1on1, windows: buildWindowsBody(values.week) };
  return buildTrainerHours(await apiPutJson(`${BASE}/${encodeURIComponent(id)}/`, body));
}
