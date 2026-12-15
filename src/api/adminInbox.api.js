// Import the HTTP helpers and the message builder.
import { apiDelete, apiGet, apiPatchJson } from './httpClient';
import { buildInboxMessage } from '../utils/buildInboxMessageModel';

// Base path of the website inbox endpoints of the admin console.
const BASE = '/admin/site-content/messages';

// Count the messages of every status, used when the backend sends a plain list without counts.
function countByStatus(messages) {
  return messages.reduce((counts, message) => ({ ...counts, [message.status]: (counts[message.status] ?? 0) + 1 }), {});
}

// Load the messages of the inbox with the number of messages per status; a plain list is accepted as well.
// The filters are the search text, the status, the topic and the first and last day (YYYY-MM-DD, both included); an empty filter is not sent.
export async function getInboxMessages({ q, status, topic, from, to, signal } = {}) {
  const query = { q: q || undefined, status: status || undefined, topic: topic || undefined, from: from || undefined, to: to || undefined };
  const raw = await apiGet(`${BASE}/`, { query, signal });
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : [];
  const messages = list.map(buildInboxMessage).filter(Boolean);
  const hasCounts = typeof raw?.counts === 'object' && raw.counts !== null && !Array.isArray(raw.counts);
  return { counts: hasCounts ? raw.counts : countByStatus(messages), messages };
}

// Change the status of a message ("new", "read" or "archived") and return the message built from the answer.
export async function setInboxMessageStatus({ id, status }) {
  return buildInboxMessage(await apiPatchJson(`${BASE}/${encodeURIComponent(id)}/`, { status }));
}

// Delete a message for good.
export function deleteInboxMessage({ id }) {
  return apiDelete(`${BASE}/${encodeURIComponent(id)}/`);
}
