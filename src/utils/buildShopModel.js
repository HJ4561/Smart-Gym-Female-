// Import the shared number reader and the price formatter.
import { toNumber } from './buildDashboardModel';
import { formatPrice } from './formatPrice';
// Import the texts that name the categories, the order statuses and the pickup places.
import { shopText } from '../data/member/shop';

// Read the texts that the builders need.
const { allProductsLabel, orders: ordersText, currency } = shopText;
const { statuses, pickup } = ordersText;

// Value that sorts a category without a display order after the ordered ones.
const LAST_ORDER = Number.MAX_SAFE_INTEGER;

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Convert an identifier into text; texts and finite numbers are accepted, anything else becomes an empty string.
function toIdText(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return toText(value);
}

// Round an amount to two decimals.
function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

// Turn a code such as "on_its_way" into readable text: underscores become spaces and the first letter is a capital.
function toReadable(value) {
  const text = toText(value).replace(/_/g, ' ');
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : '';
}

// Format an amount as "SAR 24.99"; an unreadable amount is shown as zero, never as "NaN".
export function formatShopAmount(value) {
  return `${currency} ${formatPrice(toNumber(value))}`;
}

// Tell whether a product can be bought: it cannot when the backend flags it as out of stock or reports a stock of zero or less.
function readInStock(raw) {
  if (raw.in_stock === false) return false;
  const stock = raw.stock === null || raw.stock === undefined || raw.stock === '' ? Number.NaN : toNumber(raw.stock, Number.NaN);
  return !(Number.isFinite(stock) && stock <= 0);
}

// Build one product of the catalogue; the result is null when the answer has no identifier.
export function buildProduct(raw) {
  if (!isPlainObject(raw)) return null;
  if (toIdText(raw.id) === '') return null;
  // The category is a nested object; a missing one leaves the category fields empty.
  const category = isPlainObject(raw.category) ? raw.category : {};
  const price = toNumber(raw.price);
  // The original price counts only when it is a number above the current price.
  const original = toNumber(raw.original_price, Number.NaN);
  return {
    id: raw.id,
    name: toText(raw.name),
    sku: toText(raw.sku),
    categoryKey: toIdText(category.key),
    categoryName: toText(category.name),
    categoryOrder: toNumber(category.display_order, LAST_ORDER),
    description: toText(raw.description),
    image: toText(raw.image_url),
    price,
    originalPrice: Number.isFinite(original) && original > price ? original : null,
    priceNote: toText(raw.price_note),
    badge: toText(raw.badge_top),
    inStock: readInStock(raw),
  };
}

// Build the product list: unreadable entries are dropped and the order of the backend is kept.
export function buildProducts(list) {
  if (!Array.isArray(list)) return [];
  return list.map(buildProduct).filter(Boolean);
}

// Build the category chips from the products: the "all" chip first, then one chip per category, ordered by display order and name.
export function buildCategoryChips(products) {
  const list = Array.isArray(products) ? products : [];
  // Collect every category once, using its key as the identity.
  const byKey = new Map();
  list.forEach((product) => {
    if (product?.categoryKey && !byKey.has(product.categoryKey)) {
      byKey.set(product.categoryKey, { id: product.categoryKey, label: product.categoryName || toReadable(product.categoryKey), order: product.categoryOrder });
    }
  });
  const chips = [...byKey.values()].sort((first, second) => first.order - second.order || first.label.localeCompare(second.label));
  return [{ id: 'all', label: allProductsLabel }, ...chips.map(({ id, label }) => ({ id, label }))];
}

// The cart of a member without any line.
export const EMPTY_CART = { id: null, items: [], subtotal: 0, itemCount: 0, updatedAt: '' };

// Build the cart of the backend; the result is null when the answer is not a cart.
export function buildCart(raw) {
  if (!isPlainObject(raw) || !Array.isArray(raw.items)) return null;
  // A line without an identifier or without a readable product cannot be changed, so it is dropped.
  const items = raw.items.flatMap((item) => {
    if (!isPlainObject(item) || toIdText(item.id) === '') return [];
    const product = buildProduct(item.product);
    if (!product) return [];
    return [{ id: item.id, product, quantity: toNumber(item.quantity), lineTotal: toNumber(item.line_total) }];
  });
  // Use the count of the backend when it is a number, otherwise add up the quantities.
  const reported = toNumber(raw.item_count, Number.NaN);
  return {
    id: raw.id ?? null,
    items,
    subtotal: toNumber(raw.subtotal),
    itemCount: Number.isFinite(reported) ? reported : items.reduce((sum, item) => sum + item.quantity, 0),
    updatedAt: toText(raw.updated_at),
  };
}

// Build the answer of the promo preview; the result is null without a code or without a numeric percentage.
export function buildPromo(raw) {
  if (!isPlainObject(raw)) return null;
  const code = toText(raw.code);
  const percent = toNumber(raw.discount_percent, Number.NaN);
  if (!code || !Number.isFinite(percent)) return null;
  return { code, percent, description: toText(raw.description) };
}

// Estimate the totals shown before an order is placed; the backend calculates the real ones when the order is placed.
export function estimateTotals({ subtotal, percent, vatRate } = {}) {
  const base = Math.max(0, toNumber(subtotal));
  // A missing or negative percentage counts as no discount, and a discount never exceeds the subtotal.
  const safePercent = Math.min(100, Math.max(0, toNumber(percent)));
  const discount = roundMoney((base * safePercent) / 100);
  const vat = roundMoney((base - discount) * Math.max(0, toNumber(vatRate)));
  return { subtotal: roundMoney(base), discount, vat, total: roundMoney(base - discount + vat) };
}

// Pick the label and the pill tone of an order status; an unknown status is shown readable in the neutral tone.
function describeOrderStatus(status) {
  const known = statuses[status.toLowerCase()];
  if (known) return known;
  return { label: toReadable(status), tone: 'neutral' };
}

// Read the name of the pickup facility; the backend may send a text or an object with a name.
function readFacility(value) {
  if (isPlainObject(value)) return toText(value.name);
  return toText(value);
}

// Build one line of an order.
function buildOrderItem(raw, index, number) {
  if (!isPlainObject(raw)) return null;
  return {
    id: toIdText(raw.id) || `${number}-${index}`,
    name: toText(raw.product_name),
    sku: toText(raw.product_sku),
    unitPrice: toNumber(raw.unit_price),
    quantity: toNumber(raw.quantity),
    lineTotal: toNumber(raw.line_total),
  };
}

// Build one order; the result is null when the answer has no order number.
export function buildOrder(raw) {
  if (!isPlainObject(raw)) return null;
  const number = toIdText(raw.order_number);
  if (!number) return null;
  const status = toText(raw.status);
  const { label, tone } = describeOrderStatus(status);
  const items = Array.isArray(raw.items) ? raw.items.map((item, index) => buildOrderItem(item, index, number)).filter(Boolean) : [];
  const lockerNumber = toIdText(raw.locker_number);
  const pickupFacility = readFacility(raw.pickup_facility);
  // The pickup place is the locker when there is one, otherwise the front desk, followed by the facility name when it is known.
  const place = lockerNumber ? pickup.locker(lockerNumber) : pickup.counter;
  const reportedCount = toNumber(raw.item_count, Number.NaN);
  return {
    id: toIdText(raw.id) || number,
    number,
    status,
    statusLabel: label,
    tone,
    deliveryMethod: toText(raw.delivery_method),
    subtotal: toNumber(raw.subtotal),
    discount: toNumber(raw.discount),
    tax: toNumber(raw.tax),
    total: toNumber(raw.total),
    promoCode: toText(raw.promo_code),
    lockerNumber,
    pickupFacility,
    pickupText: pickupFacility ? `${place} · ${pickupFacility}` : place,
    itemCount: Number.isFinite(reportedCount) ? reportedCount : items.length,
    items,
    notes: toText(raw.notes),
    createdAt: toText(raw.created_at),
    readyAt: toText(raw.ready_at),
    completedAt: toText(raw.completed_at),
  };
}

// Build the order list: unreadable rows are dropped and the newest order comes first.
export function buildOrders(list) {
  if (!Array.isArray(list)) return [];
  // Read the time of an order as a number so the comparison never depends on text order.
  const timeOf = (order) => {
    const time = Date.parse(order.createdAt);
    return Number.isNaN(time) ? 0 : time;
  };
  return list
    .map(buildOrder)
    .filter(Boolean)
    .sort((first, second) => timeOf(second) - timeOf(first));
}

// Put an order status into one of the groups of the status chips; an unknown status belongs to "other" and is listed under "All" only.
export function getOrderGroup(status) {
  const key = toText(status).toLowerCase();
  if (key === 'pending') return 'pay';
  if (['paid', 'preparing', 'ready', 'dispatched'].includes(key)) return 'progress';
  if (key === 'completed') return 'done';
  if (key === 'cancelled' || key === 'refunded') return 'closed';
  return 'other';
}

// Pick the message to show when a request fails: the sentence of the backend when there is one, otherwise the fallback text.
export function getShopErrorMessage(error, fallback) {
  const detail = toText(error?.detail);
  return detail || fallback;
}
