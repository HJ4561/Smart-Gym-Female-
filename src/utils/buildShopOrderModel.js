// Import the number reader and the texts of the order screens.
import { toNumber } from './buildDashboardModel';
import { adminShopOrdersText } from '../data/admin/shopOrders';

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Read an amount that may arrive as a number or as text; the result is null when it is missing or unreadable.
const toMoney = (value) => toNumber(value, null);

// Turn a technical word such as "trainer_session" into readable text such as "Trainer session".
export function toReadableText(value) {
  const text = toText(value).replace(/[_-]+/g, ' ');
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : '';
}

// Tell how an order was paid: "locker" for locker credit, "card" for a card payment, "none" when nothing was paid and "other" for any other value.
export function getPaymentKind(paidWith) {
  const value = toText(paidWith).toLowerCase();
  if (!value) return 'none';
  if (value === 'locker_credit') return 'locker';
  if (value.includes('card') || value.includes('moyasar')) return 'card';
  return 'other';
}

// Build the plain order of the list from one backend order; it never throws for missing or wrongly typed fields.
export function buildShopOrder(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const member = source.member && typeof source.member === 'object' ? source.member : {};
  return {
    number: toText(source.order_number),
    status: toText(source.status),
    memberName: toText(member.name),
    memberEmail: toText(member.email),
    deliveryMethod: toText(source.delivery_method),
    lockerNumber: toText(source.locker_number),
    total: toNumber(source.total),
    itemCount: toNumber(source.item_count),
    paidWith: toText(source.paid_with),
    paymentStatus: toText(source.payment_status),
    createdAt: toText(source.created_at),
    // The allowed next statuses are a list of texts and empty when missing.
    next: Array.isArray(source.next) ? source.next.filter((item) => typeof item === 'string') : [],
    // An order can only be refunded when the backend says so.
    refundable: source.refundable === true,
  };
}

// Build the detail of one order from the answer of the detail endpoint; it never throws.
export function buildShopOrderDetail(raw) {
  const root = raw && typeof raw === 'object' ? raw : {};
  // The backend nests the detail of the order under "detail"; an answer that already is the plain detail is read as it is.
  const source = root.detail && typeof root.detail === 'object' ? root.detail : root;
  const lines = Array.isArray(source.items) ? source.items : [];
  return {
    number: toText(source.order_number),
    status: toText(source.status),
    deliveryMethod: toText(source.delivery_method),
    subtotal: toMoney(source.subtotal),
    discount: toMoney(source.discount),
    tax: toMoney(source.tax),
    total: toMoney(source.total),
    promoCode: toText(source.promo_code),
    lockerNumber: toText(source.locker_number),
    pickupFacility: toText(source.pickup_facility),
    notes: toText(source.notes),
    createdAt: toText(source.created_at),
    readyAt: toText(source.ready_at),
    completedAt: toText(source.completed_at),
    items: lines.map((line, index) => ({
      id: line?.id ?? index,
      name: toText(line?.product_name),
      sku: toText(line?.product_sku),
      unitPrice: toNumber(line?.unit_price),
      quantity: toNumber(line?.quantity),
      lineTotal: toNumber(line?.line_total),
    })),
  };
}

// Build the numbers of the status chips from the counts of the backend.
// "open" adds the statuses that still need work and "all" adds every count.
export function buildOrderCounts(counts) {
  const source = counts && typeof counts === 'object' ? counts : {};
  const read = (status) => toNumber(source[status]);
  return {
    open: read('paid') + read('preparing') + read('ready') + read('dispatched'),
    ready: read('ready'),
    pending: read('pending'),
    completed: read('completed'),
    refunded: read('refunded'),
    cancelled: read('cancelled'),
    all: Object.values(source).reduce((sum, value) => sum + toNumber(value), 0),
  };
}

// Build one payment that is waiting for review from the backend payment intent.
export function buildReviewItem(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const member = source.member && typeof source.member === 'object' ? source.member : {};
  return {
    id: source.id ?? null,
    memberName: toText(member.name),
    memberEmail: toText(member.email),
    description: toText(source.description),
    purpose: toReadableText(source.purpose),
    amount: toNumber(source.amount),
    method: toReadableText(source.method),
    paidAt: toText(source.paid_at),
    failureReason: toText(source.failure_reason),
  };
}

// Find the main fulfilment button of an order: the first allowed next status that is not "cancelled".
// The result is { status, label } or null when the order has no such step.
export function getOrderPrimaryAction(order) {
  const status = (order?.next ?? []).find((item) => item !== 'cancelled');
  const label = status ? adminShopOrdersText.actions[status] : undefined;
  return status && label ? { status, label } : null;
}

// Describe the status of an order for a pill: a known status has its own label and tone, any other value becomes readable neutral text.
export function getStatusPresentation(status) {
  return adminShopOrdersText.statuses[status] ?? { label: toReadableText(status), tone: 'neutral' };
}

// Describe how an order was paid as a label for a pill or a CSV cell; "icon" is only present for the two known kinds.
export function getPaymentPresentation(paidWith) {
  const kind = getPaymentKind(paidWith);
  if (kind === 'none') return { kind, label: adminShopOrdersText.table.notPaidLabel };
  if (kind === 'other') return { kind, label: toReadableText(paidWith) };
  return { kind, ...adminShopOrdersText.payments[kind] };
}

// Describe where an order is handed over: the locker number of a locker order, otherwise the front desk; an unknown delivery gives an empty text.
export function getPickupLabel(order) {
  const { pickup } = adminShopOrdersText.table;
  if (order?.lockerNumber) return pickup.locker(order.lockerNumber);
  if (order?.deliveryMethod === 'locker') return pickup.lockerWithoutNumber;
  if (order?.deliveryMethod === 'counter') return pickup.counter;
  return '';
}
