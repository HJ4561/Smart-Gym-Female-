// Import the HTTP helpers, the model builders and the photo form builder.
import { apiDelete, apiGet, apiPatchJson, apiPostForm, apiPostJson } from './httpClient';
import { buildShopProduct, buildShopProductBody, buildShopStats } from '../utils/buildShopProductModel';
import { buildImageForm } from '../utils/buildImageForm';
import { readApprovalNotice } from '../utils/readApprovalState';

// Base path of the shop endpoints of the admin console.
const BASE = '/admin/shop';

// Read a list answer: a plain list, or an object that holds the list in "results".
const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);

// Load the products; only the filters that have a value are sent.
export async function getAdminShopProducts({ status, category, q, signal } = {}) {
  const raw = await apiGet(`${BASE}/products/`, { query: { q, category, status }, signal });
  return toList(raw).map(buildShopProduct);
}

// Load the ids of the products that the backend counts as low on stock, because only the backend knows the limit.
export async function getAdminShopLowIds({ signal } = {}) {
  const raw = await apiGet(`${BASE}/products/`, { query: { status: 'low' }, signal });
  return toList(raw)
    .map((item) => item?.id)
    .filter((id) => id !== undefined && id !== null);
}

// Load the figures of the statistic tiles.
export async function getAdminShopStats({ signal } = {}) {
  return buildShopStats(await apiGet(`${BASE}/stats/`, { signal }));
}

// Create a product from validated form values and return the product built from the answer.
export async function createAdminShopProduct({ values }) {
  return buildShopProduct(await apiPostJson(`${BASE}/products/`, buildShopProductBody(values)));
}

// Change a product with the body of changed fields and return the product built from the answer.
export async function updateAdminShopProduct({ id, changes }) {
  return buildShopProduct(await apiPatchJson(`${BASE}/products/${encodeURIComponent(id)}/`, changes));
}

// Delete a product and return the sentence of the backend when the removal was sent to an administrator for approval; the result is an empty text when the product was removed at once.
export async function deleteAdminShopProduct({ id }) {
  return readApprovalNotice(await apiDelete(`${BASE}/products/${encodeURIComponent(id)}/`));
}

// Upload the photo of a product and return the product built from the answer.
export async function uploadAdminShopProductImage({ id, file }) {
  return buildShopProduct(await apiPostForm(`${BASE}/products/${encodeURIComponent(id)}/image/`, buildImageForm(file)));
}

// Ask the backend for the next free product code of a category; when a product is edited its id is sent too, so its own code is not counted as taken.
// The answer is the code text, or an empty text when the backend sends none.
export async function getNextProductSku({ categoryId, productId, signal } = {}) {
  const raw = await apiGet(`${BASE}/products/next-sku/`, { query: { category_id: categoryId, product_id: productId }, signal });
  return typeof raw?.sku === 'string' ? raw.sku.trim() : '';
}
