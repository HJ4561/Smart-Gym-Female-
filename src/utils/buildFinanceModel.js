// Import the number converter shared by the data builders and the texts of the ledger.
import { toNumber } from './buildDashboardModel';
import { adminFinanceText } from '../data/admin/finance';

// Read a plain object, or an empty object for anything else, so every field access below is safe.
const asObject = (raw) => (raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : {});

// Read a text field; anything that is not text becomes an empty text.
const asText = (value) => (typeof value === 'string' ? value : '');

// Turn a backend word such as "locker_topup" into readable text: underscores become spaces and the first letter is a capital.
export function toReadableText(value) {
  const text = asText(value).replace(/_/g, ' ').trim();
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : '';
}

// Labels of the transaction types and of the statuses that the ledger knows; any other value is shown as readable text.
const { typeLabels, statuses } = adminFinanceText.table;

// Build the tiles of the summary from the overview answer.
export function buildFinanceSummary(overview) {
  const source = asObject(overview);
  return {
    rangeLabel: asText(source.range_label),
    received: toNumber(source.received),
    payments: toNumber(source.payment_count),
    thisMonth: toNumber(source.this_month),
    runRate: toNumber(source.run_rate),
    reviewAmount: toNumber(source.review_amount),
    reviewCount: toNumber(source.review_count),
    refunds: toNumber(source.refunds),
  };
}

// Build the bars of the 12 month chart: the short month name and the revenue.
export function buildMonths(list) {
  if (!Array.isArray(list)) return [];
  return list.map((entry) => {
    const item = asObject(entry);
    return { label: asText(item.short) || asText(item.month), value: toNumber(item.revenue) };
  });
}

// Build rows of label, amount and share; a missing share is calculated from the total and never becomes NaN.
function buildShareRows(list) {
  if (!Array.isArray(list)) return [];
  const rows = list.map((entry) => asObject(entry)).map((entry) => ({ label: asText(entry.label), value: toNumber(entry.value), rawPercent: entry.percent }));
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  return rows.map((row) => ({ label: row.label, value: row.value, percent: toNumber(row.rawPercent, total > 0 ? (row.value / total) * 100 : 0) }));
}

// Build the revenue streams, the payment methods and the total of the chosen range.
export function buildStreams(raw) {
  const source = asObject(raw);
  return { streams: buildShareRows(source.streams), methods: buildShareRows(source.payment_methods), total: toNumber(source.total) };
}

// Build the list of the members who paid the most, together with the sum of their payments (all time).
export function buildTopMembers(raw) {
  const source = asObject(raw);
  const list = Array.isArray(source.members) ? source.members : [];
  const members = list.map((entry, index) => {
    const item = asObject(entry);
    const name = asText(item.name);
    return { rank: toNumber(item.rank, index + 1), id: asText(String(item.id ?? index)), name, initials: asText(item.initials) || name.trim().slice(0, 2).toUpperCase(), tier: asText(item.tier), ltv: toNumber(item.ltv) };
  });
  return { members, total: toNumber(source.total_ltv) };
}

// Build one transaction of the ledger; the answer is null unless it carries a transaction id.
export function buildTransaction(raw) {
  const source = asObject(raw);
  const reference = asText(source.transaction_id).trim();
  if (!reference) return null;
  const status = asText(source.status).trim().toLowerCase();
  const type = asText(source.type).trim();
  return {
    id: asText(String(source.id ?? reference)),
    reference,
    memberName: asText(source.member_name),
    memberEmail: asText(source.member_email),
    description: asText(source.description),
    type,
    typeLabel: typeLabels[type] ?? toReadableText(type),
    amount: toNumber(source.amount),
    method: asText(source.method),
    status,
    statusLabel: statuses[status]?.label ?? toReadableText(status),
    // Known statuses carry their own tone; every other status stays neutral.
    tone: statuses[status]?.tone ?? 'neutral',
    createdAt: asText(source.created_at),
    receiptUrl: asText(source.receipt_url),
  };
}

// Build one page of the server paged ledger; there is always at least one page.
export function buildTransactionPage(raw) {
  const source = asObject(raw);
  const rows = (Array.isArray(source.results) ? source.results : []).map((entry) => buildTransaction(entry)).filter(Boolean);
  return { rows, total: toNumber(source.total, rows.length), page: Math.max(1, toNumber(source.page, 1)), pages: Math.max(1, toNumber(source.pages, 1)) };
}

// Read an amount that may be missing; a missing amount stays null so the panel can show a dash instead of a false zero.
const asMoney = (value) => (value === undefined || value === null || value === '' ? null : toNumber(value, null));

// Calculate the VAT rate of a transaction from its tax and its subtotal; null when it cannot be known (no subtotal or no tax).
function readVatRate(subtotal, tax) {
  if (subtotal === null || tax === null || subtotal <= 0) return null;
  return Math.round((tax / subtotal) * 1000) / 10;
}

// Build the detail of one transaction: the amounts, the payment, the invoice behind it and the single line item that the backend describes.
export function buildTransactionDetail(raw) {
  const source = asObject(raw);
  // The member can be sent as a name or as a small object with a name.
  const memberSource = source.member;
  const memberName = typeof memberSource === 'string' ? memberSource : asText(asObject(memberSource).name) || asText(source.member_name);
  const status = asText(source.status).trim().toLowerCase();
  const type = asText(source.type).trim();
  const subtotal = asMoney(source.subtotal);
  const tax = asMoney(source.tax_amount);
  const amount = asMoney(source.amount);
  const invoiceSource = asObject(source.invoice);
  const hasInvoice = asText(invoiceSource.number) !== '';
  return {
    reference: asText(source.transaction_id),
    memberName,
    memberEmail: asText(source.member_email),
    memberId: source.member_id === undefined || source.member_id === null ? '' : String(source.member_id),
    description: asText(source.description),
    type,
    typeLabel: typeLabels[type.toLowerCase()] ?? toReadableText(type),
    amount,
    subtotal,
    tax,
    vatRate: readVatRate(subtotal, tax),
    status,
    statusLabel: statuses[status]?.label ?? toReadableText(status),
    tone: statuses[status]?.tone ?? 'neutral',
    method: asText(source.method),
    gatewayReference: asText(source.gateway_reference),
    createdAt: asText(source.created_at),
    settledAt: asText(source.settled_at),
    receiptUrl: asText(source.receipt_url),
    invoice: hasInvoice ? { number: asText(invoiceSource.number), status: toReadableText(invoiceSource.status), total: asMoney(invoiceSource.total), paidAt: asText(invoiceSource.paid_at) } : null,
  };
}
