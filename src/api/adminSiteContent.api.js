// Import the HTTP helpers, the model builders and the image form builder.
import { apiGet, apiPatchJson, apiPostForm, apiPostJson } from './httpClient';
import { buildSiteImage, buildSitePage, buildSiteText } from '../utils/buildSiteContentModel';
import { buildImageForm } from '../utils/buildImageForm';

// Base path of the site content endpoints of the admin console.
const BASE = '/admin/site-content';

// Read a list answer: a plain list, or an object that holds the list in "results".
const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);
// Put a key into a path; keys can hold dots, slashes or spaces.
const keyPath = (key) => encodeURIComponent(key);

// Load the groups (pages) of the website with the number of their texts and images.
export async function getSiteContentPages({ signal } = {}) {
  return toList(await apiGet(`${BASE}/pages/`, { signal })).map(buildSitePage).filter(Boolean);
}

// Load the texts; only the filters that have a value are sent.
export async function getSiteTexts({ page, q, customizedOnly, signal } = {}) {
  const raw = await apiGet(`${BASE}/texts/`, { query: { page, q, customized: customizedOnly ? 'true' : undefined }, signal });
  return toList(raw).map(buildSiteText).filter(Boolean);
}

// Save the English value of a text and return the text built from the answer.
export async function updateSiteText({ key, en }) {
  return buildSiteText(await apiPatchJson(`${BASE}/texts/${keyPath(key)}/`, { en }));
}

// Put the original value of a text back and return the text built from the answer.
export async function resetSiteText({ key }) {
  return buildSiteText(await apiPostJson(`${BASE}/texts/${keyPath(key)}/reset/`, {}));
}

// Load the images of one group, or of every group when no page is given.
export async function getSiteImages({ page, signal } = {}) {
  return toList(await apiGet(`${BASE}/images/`, { query: { page }, signal })).map(buildSiteImage).filter(Boolean);
}

// Save an image: a chosen file is uploaded together with its description, otherwise only the description is sent.
export async function saveSiteImage({ key, file, alt }) {
  const path = `${BASE}/images/${keyPath(key)}/`;
  if (file) {
    const form = buildImageForm(file);
    form.append('alt_en', alt ?? '');
    return buildSiteImage(await apiPostForm(path, form));
  }
  return buildSiteImage(await apiPatchJson(path, { alt_en: alt ?? '' }));
}

// Remove the uploaded file of an image and return the image built from the answer.
export async function resetSiteImage({ key }) {
  return buildSiteImage(await apiPostJson(`${BASE}/images/${keyPath(key)}/reset/`, {}));
}
