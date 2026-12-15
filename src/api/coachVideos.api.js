// Import the HTTP helpers, the model builders and the photo form builder.
import { apiDelete, apiGet, apiPatchJson, apiPostForm, apiPostJson } from './httpClient';
import { buildCoachMachine, buildCoachVideo, buildCoachVideos } from '../utils/buildCoachVideoModel';
import { buildImageForm } from '../utils/buildImageForm';

// Base path of the video endpoints of the coach portal.
const BASE = '/coach/videos';

// Read the sentence that the backend sends with an answer; an answer without one gives an empty text.
const detailOf = (raw) => (typeof raw?.detail === 'string' ? raw.detail : '');

// Load the videos of the signed-in coach; the backend narrows them by the search text (title and machine), the approval state and the tier; an empty filter is not sent.
export async function getCoachVideos({ q = '', status = '', tier = '', signal } = {}) {
  return buildCoachVideos(await apiGet(`${BASE}/`, { query: { q: q.trim() || undefined, status: status || undefined, tier: tier || undefined }, signal }));
}

// Search the machines a video can be added to; an empty text lists the machines without a filter.
export async function searchCoachMachines(q, { signal } = {}) {
  const raw = await apiGet('/coach/machines/', { query: { q }, signal });
  return (Array.isArray(raw) ? raw : []).map(buildCoachMachine).filter(Boolean);
}

// Add a video to a machine from the body of the form; the gym approves it before members see it.
// The result holds the video built from the answer and the sentence of the backend.
export async function createCoachVideo(body) {
  const raw = await apiPostJson(`${BASE}/`, body);
  return { video: buildCoachVideo(raw), detail: detailOf(raw) };
}

// Change a video with the body of the changed fields: hiding or showing applies at once, other fields of a live video wait for the gym.
// The result holds the video built from the answer and the sentence of the backend.
export async function updateCoachVideo(id, changes) {
  const raw = await apiPatchJson(`${BASE}/${encodeURIComponent(id)}/`, changes);
  return { video: buildCoachVideo(raw), detail: detailOf(raw) };
}

// Upload the still that members see before a video plays; the backend reads the file from the field "image".
export async function uploadCoachVideoThumbnail(id, file) {
  const raw = await apiPostForm(`${BASE}/${encodeURIComponent(id)}/thumbnail/`, buildImageForm(file));
  return { detail: detailOf(raw) };
}

// Delete a video; the answer has no body.
export async function deleteCoachVideo(id) {
  await apiDelete(`${BASE}/${encodeURIComponent(id)}/`);
}
