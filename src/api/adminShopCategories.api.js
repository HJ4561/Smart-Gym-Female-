// Import the HTTP helpers and the model builders.
import { apiDelete, apiGet, apiPatchJson, apiPostJson } from './httpClient';
import { buildShopCategory, buildShopCategoryBody } from '../utils/buildShopCategoryModel';
import { readApprovalNotice } from '../utils/readApprovalState';

// Base path of the category endpoints of the admin console.
const BASE = '/admin/shop/categories';

// Load every category in the order of the backend.
export async function getAdminShopCategories({ signal } = {}) {
  const raw = await apiGet(`${BASE}/`, { signal });
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : [];
  return list.map(buildShopCategory);
}

// Create a category from validated values and return the category built from the answer.
export async function createAdminShopCategory({ values }) {
  return buildShopCategory(await apiPostJson(`${BASE}/`, buildShopCategoryBody(values)));
}

// Change a category with the body of changed fields and return the category built from the answer.
export async function updateAdminShopCategory({ id, changes }) {
  return buildShopCategory(await apiPatchJson(`${BASE}/${encodeURIComponent(id)}/`, changes));
}

// Delete a category and return the sentence of the backend when the removal was sent to an administrator for approval; the result is an empty text when the category was removed at once.
export async function deleteAdminShopCategory({ id }) {
  return readApprovalNotice(await apiDelete(`${BASE}/${encodeURIComponent(id)}/`));
}
