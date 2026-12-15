// Import the HTTP helpers and the model builders.
import { apiDelete, apiGet, apiPatchJson, apiPostJson } from './httpClient';
import { buildShopPromo, buildShopPromoBody } from '../utils/buildShopPromoModel';
import { readApprovalNotice } from '../utils/readApprovalState';

// Base path of the promo code endpoints of the admin console.
const BASE = '/admin/shop/promos';

// Load the promo codes in the order of the backend; a search text is applied by the backend to the code and the description.
export async function getAdminShopPromos({ q, signal } = {}) {
  const raw = await apiGet(`${BASE}/`, { query: { q: q || undefined }, signal });
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : [];
  return list.map(buildShopPromo);
}

// Create a promo code from validated values and return the code built from the answer.
export async function createAdminShopPromo({ values }) {
  return buildShopPromo(await apiPostJson(`${BASE}/`, buildShopPromoBody(values)));
}

// Change a promo code with the body of changed fields and return the code built from the answer.
export async function updateAdminShopPromo({ id, changes }) {
  return buildShopPromo(await apiPatchJson(`${BASE}/${encodeURIComponent(id)}/`, changes));
}

// Delete a promo code and return the sentence of the backend when the removal was sent to an administrator for approval; the result is an empty text when the promo code was removed at once.
export async function deleteAdminShopPromo({ id }) {
  return readApprovalNotice(await apiDelete(`${BASE}/${encodeURIComponent(id)}/`));
}
