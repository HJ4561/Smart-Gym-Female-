// Import the HTTP helpers, the error class, the model builder and the image form builder.
import { ApiError, apiDelete, apiGet, apiPatchJson, apiPostForm, apiPostJson } from './httpClient';
import { buildCollection } from '../utils/buildWebsiteListModel';
import { buildImageForm } from '../utils/buildImageForm';

// Base path of the collection endpoints of the admin console.
const BASE = '/admin/site-content/collections';

// Read a list answer: a plain list, or an object that holds the list in "results".
const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);
// Path of the items of one collection.
const itemsPath = (name) => `${BASE}/${encodeURIComponent(name)}/items`;
// Tell whether a value is a plain object.
const isPlainObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

// Read the message of one field of a refused item: a translated field may answer with an object that holds the English messages.
const pickMessages = (value) => (isPlainObject(value) ? (value.en ?? Object.values(value)[0]) : value);

// Lift the field messages that the backend may nest below "data" to the top level, where the form looks for them; every other failure passes unchanged.
function liftFieldErrors(error) {
  if (!(error instanceof ApiError) || !isPlainObject(error.fieldErrors?.data)) throw error;
  const { data, ...rest } = error.fieldErrors;
  const lifted = Object.fromEntries(Object.entries(data).map(([field, value]) => [field, pickMessages(value)]));
  throw new ApiError({ status: error.status, detail: error.detail, fieldErrors: { ...rest, ...lifted }, code: error.code, body: error.body });
}

// Load the schemas of the editable collections; they give the tabs and the fields of the form.
export async function getWebsiteCollections({ signal } = {}) {
  return toList(await apiGet(`${BASE}/`, { signal })).map(buildCollection).filter(Boolean);
}

// Load the items of a collection, hidden ones included, in the stored order; the rows stay as the backend sends them.
// The filters are the search text, "true" or "false" for the visibility and the chosen value of any choice field by its name (for example category); an empty filter is not sent.
export async function getCollectionItems({ name, q, active, choices, signal } = {}) {
  const query = { ...Object.fromEntries(Object.entries(choices ?? {}).filter(([, value]) => value)), q: q || undefined, active: active || undefined };
  return toList(await apiGet(`${itemsPath(name)}/`, { query, signal }));
}

// Create an item; the web address is sent only when it is filled. The answer is the created item.
export function createCollectionItem({ name, data, isActive, slug }) {
  const body = { data, is_active: isActive, ...(slug ? { slug } : {}) };
  return apiPostJson(`${itemsPath(name)}/`, body).catch(liftFieldErrors);
}

// Change an item with the body of the changed fields; the answer is the item.
export function updateCollectionItem({ name, id, changes }) {
  return apiPatchJson(`${itemsPath(name)}/${encodeURIComponent(id)}/`, changes).catch(liftFieldErrors);
}

// Delete an item together with its photo.
export function deleteCollectionItem({ name, id }) {
  return apiDelete(`${itemsPath(name)}/${encodeURIComponent(id)}/`);
}

// Upload the photo of an item; the answer is the item.
export function uploadCollectionItemImage({ name, id, file }) {
  return apiPostForm(`${itemsPath(name)}/${encodeURIComponent(id)}/image/`, buildImageForm(file));
}

// Remove the uploaded photo of an item; the answer is the item.
export function resetCollectionItemImage({ name, id }) {
  return apiPostJson(`${itemsPath(name)}/${encodeURIComponent(id)}/image/reset/`, {});
}

// Save the order of a collection; "ids" holds every item id exactly once, from first to last.
export function reorderCollection({ name, ids }) {
  return apiPostJson(`${BASE}/${encodeURIComponent(name)}/reorder/`, { ids });
}
