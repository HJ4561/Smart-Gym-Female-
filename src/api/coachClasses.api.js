// Import the HTTP helpers and the builders of the class and of a post.
import { apiDelete, apiGet, apiPostForm, apiPostJson } from './httpClient';
import { buildCoachClassEntry, buildCoachClassPost, buildCoachClassPostBody } from '../utils/buildCoachClassModel';

// Base path of the class endpoints of the coach portal.
const BASE = '/coach/classes';

// Load the group classes that the coach teaches for a scope ("upcoming" or "past"); the text searches the name and the room on the server and the category narrows the classes; an empty filter is not sent.
// Every item carries its class, its roster, its paid sessions, its dates with their posts and its posts; an item without a readable class is dropped.
export async function getCoachClasses({ scope = 'upcoming', q = '', category = '', signal } = {}) {
  const raw = await apiGet(`${BASE}/`, { query: { scope, q: q.trim() || undefined, category: category || undefined }, signal });
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : [];
  return list.map((entry) => buildCoachClassEntry(entry, scope)).filter(Boolean);
}

// Send a message or a video to a class, for every week or for one date, and return the post with the sentence of the answer.
export async function createCoachClassPost(classId, values, forDate = '') {
  const path = `${BASE}/${encodeURIComponent(classId)}/posts/`;
  const { json, form } = buildCoachClassPostBody(values, forDate);
  const raw = form ? await apiPostForm(path, form) : await apiPostJson(path, json);
  return { post: buildCoachClassPost(raw), detail: typeof raw?.detail === 'string' ? raw.detail : '' };
}

// Remove a post of a class; the answer has no body.
export async function deleteCoachClassPost(classId, postId) {
  await apiDelete(`${BASE}/${encodeURIComponent(classId)}/posts/${encodeURIComponent(postId)}/`);
}
