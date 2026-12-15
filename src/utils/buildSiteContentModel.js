// Import the shared number converter.
import { toNumber } from './buildDashboardModel';

// Convert a value into text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value : '');

// Tell whether a value is a plain object (not null and not a list).
const isPlainObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

// Build one group of the website (a page) from a row of the pages list; a row without a page code is skipped.
// The counts come as numbers or as numeric text, and the Arabic data of the backend is never read.
export function buildSitePage(raw) {
  if (!isPlainObject(raw)) return null;
  const id = toText(raw.page).trim();
  if (!id) return null;
  return {
    id,
    label: toText(raw.label).trim() || id,
    texts: toNumber(raw.texts),
    textsCustomized: toNumber(raw.texts_customized),
    images: toNumber(raw.images),
    imagesCustomized: toNumber(raw.images_customized),
  };
}

// Build one editable text from a row of the texts list; a row without a key is skipped.
// Only the English value and the English original are read, and a text counts as customized only when the backend says so.
export function buildSiteText(raw) {
  if (!isPlainObject(raw)) return null;
  const key = toText(raw.key).trim();
  if (!key) return null;
  return {
    key,
    page: toText(raw.page).trim(),
    value: toText(raw.en),
    original: toText(raw.default_en),
    customized: raw.is_customized === true,
    updatedAt: toText(raw.updated_at).trim(),
    updatedBy: toText(raw.updated_by_email).trim(),
  };
}

// Build one editable image from a row of the images list; a row without a key is skipped.
// The image in use falls back to the original when the backend sends none, and an uploaded file also makes the image customized.
export function buildSiteImage(raw) {
  if (!isPlainObject(raw)) return null;
  const key = toText(raw.key).trim();
  if (!key) return null;
  const defaultUrl = toText(raw.default_url).trim();
  const uploadedUrl = toText(raw.uploaded_url).trim();
  return {
    key,
    page: toText(raw.page).trim(),
    label: toText(raw.label).trim() || key,
    url: toText(raw.url).trim() || defaultUrl,
    defaultUrl,
    uploadedUrl,
    alt: toText(raw.alt_en),
    customized: raw.is_customized === true || uploadedUrl !== '',
  };
}

// Count the drafts that are waiting to be saved; the drafts are kept in an object by key.
export function countDrafts(drafts) {
  return isPlainObject(drafts) ? Object.keys(drafts).length : 0;
}
