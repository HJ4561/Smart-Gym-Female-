// Import the HTTP helpers and the error type.
import { ApiError, apiDelete, apiGet, apiPatchJson, apiPostJson } from './httpClient';
// Import the builders of the shop answers.
import { buildCart, buildOrder, buildOrders, buildProducts, buildPromo } from '../utils/buildShopModel';
// Import the texts of the errors raised by this layer.
import { shopText } from '../data/member/shop';

// Load the products of the shop, narrowed by the search text, a category key, the featured flag and a sort order ("price", "-price", "newest" or "popular").
// Products that are sold out are listed only when "includeSoldOut" is true. An empty filter is not sent, so a call without filters returns the products in stock.
export async function getProducts({ q, category, featured, includeSoldOut, sort, signal } = {}) {
  const query = {
    q: q || undefined,
    category: category || undefined,
    featured: featured ? 'true' : undefined,
    in_stock: includeSoldOut ? 'false' : undefined,
    sort: sort || undefined,
  };
  return buildProducts(await apiGet('/shop/products/', { query, signal }));
}

// Load the cart of the member; the result is null when the answer is not a cart.
export async function getCart({ signal } = {}) {
  return buildCart(await apiGet('/shop/cart/', { signal }));
}

// Add products to the cart; the server decides the stock and the prices, so only the identifier and the quantity are sent.
export async function addToCart({ productId, quantity }, { signal } = {}) {
  return buildCart(await apiPostJson('/shop/cart/add/', { product_id: productId, quantity }, { signal }));
}

// Set the quantity of one cart line; a quantity of zero removes the line.
export async function setCartLineQuantity({ itemId, quantity }, { signal } = {}) {
  return buildCart(await apiPatchJson(`/shop/cart/items/${encodeURIComponent(itemId)}/`, { quantity }, { signal }));
}

// Remove one line from the cart.
export async function removeCartLine(itemId, { signal } = {}) {
  return buildCart(await apiDelete(`/shop/cart/items/${encodeURIComponent(itemId)}/remove/`, { signal }));
}

// Empty the cart.
export async function clearCart({ signal } = {}) {
  return buildCart(await apiPostJson('/shop/cart/clear/', undefined, { signal }));
}

// Preview a promo code; nothing is stored on the cart and an unreadable answer is reported as an invalid code.
export async function applyPromo(code, { signal } = {}) {
  const promo = buildPromo(await apiPostJson('/shop/cart/apply-promo/', { code: String(code ?? '').trim() }, { signal }));
  if (!promo) throw new ApiError({ status: 400, detail: shopText.promo.unreadable });
  return promo;
}

// Turn the cart into an order; the optional promo code and note are sent only when they are not empty.
export async function placeOrder({ deliveryMethod, promoCode, notes }, { signal } = {}) {
  const body = { delivery_method: deliveryMethod };
  const code = String(promoCode ?? '').trim();
  const note = String(notes ?? '').trim();
  if (code) body.promo_code = code;
  if (note) body.notes = note;
  const order = buildOrder(await apiPostJson('/shop/checkout/', body, { signal }));
  if (!order) throw new ApiError({ status: 502, detail: shopText.order.unreadable });
  return order;
}

// Load the latest orders of the member, newest first.
export async function getOrders({ signal } = {}) {
  return buildOrders(await apiGet('/shop/orders/', { signal }));
}

// Load one order with its items; an unreadable answer is reported as a missing order.
export async function getOrder(orderNumber, { signal } = {}) {
  const order = buildOrder(await apiGet(`/shop/orders/${encodeURIComponent(orderNumber)}/`, { signal }));
  if (!order) throw new ApiError({ status: 404, detail: shopText.errors.orderNotFound });
  return order;
}

// Cancel an order that has not been paid yet; the answer is not used.
export async function cancelOrder(orderNumber, { signal } = {}) {
  await apiPostJson(`/shop/orders/${encodeURIComponent(orderNumber)}/cancel/`, undefined, { signal });
}
