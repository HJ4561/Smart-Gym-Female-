// Import the HTTP helpers and the model builder.
import { apiDelete, apiGet } from './httpClient';
import { buildAdminReviewList } from '../utils/buildAdminReviewModel';

// Base path of the review endpoints of the admin console.
const BASE = '/admin/reviews';

// Load one page of reviews; every filter is applied by the backend and empty filters are left out of the address.
export async function getAdminReviews({ type, status, rating, q, page, signal } = {}) {
  const query = { type, status: status || undefined, rating: rating || undefined, q: q || undefined, page: page > 1 ? page : undefined };
  return buildAdminReviewList(await apiGet(`${BASE}/`, { query, signal }));
}

// Delete one review; "type" is "course" or "trainer".
export async function deleteAdminReview({ type, id }) {
  await apiDelete(`${BASE}/${encodeURIComponent(type)}/${encodeURIComponent(id)}/`);
}
