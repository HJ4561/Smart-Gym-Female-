// Import the HTTP helpers and the model builders.
import { apiGet, apiPostJson } from './httpClient';
import { buildReviewItem, buildShopOrder, buildShopOrderDetail } from '../utils/buildShopOrderModel';

// Base path of the order endpoints of the admin console and path of the payment review.
const BASE = '/admin/shop/orders';
const PAYMENTS = '/admin/payments';

// Read a list answer: a plain list, or an object that holds the list in "results".
const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);

// Load the orders together with the number of orders per status; only the filters that have a value are sent.
export async function getAdminShopOrders({ status, q, signal } = {}) {
  const raw = await apiGet(`${BASE}/`, { query: { q, status }, signal });
  return {
    counts: raw?.counts && typeof raw.counts === 'object' ? raw.counts : {},
    orders: toList(raw?.results).map(buildShopOrder),
  };
}

// Load the detail of one order.
export async function getAdminShopOrder({ number, signal }) {
  return buildShopOrderDetail(await apiGet(`${BASE}/${encodeURIComponent(number)}/`, { signal }));
}

// Move an order to a new status and return the order built from the answer.
export async function setAdminShopOrderStatus({ number, status }) {
  return buildShopOrder(await apiPostJson(`${BASE}/${encodeURIComponent(number)}/status/`, { status }));
}

// Refund an order to the card or to locker credit and return the order built from the answer; an empty reason is left out.
export async function refundAdminShopOrder({ number, reason, restock }) {
  const body = { restock: Boolean(restock) };
  if (reason) body.reason = reason;
  return buildShopOrder(await apiPostJson(`${BASE}/${encodeURIComponent(number)}/refund/`, body));
}

// Load the payments in review: money was taken but nothing was delivered.
export async function getAdminPaymentReview({ signal } = {}) {
  return toList(await apiGet(`${PAYMENTS}/review/`, { signal })).map(buildReviewItem);
}

// Stand-in for the payments in review of a role that may not see them: the answer is an empty list and no request is sent.
export async function getNoPaymentReview() {
  return [];
}

// Refund one payment in review.
export async function refundAdminPayment({ id, reason }) {
  await apiPostJson(`${PAYMENTS}/intents/${encodeURIComponent(id)}/refund/`, { reason });
}
