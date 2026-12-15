// Import the number converter and the failure helper shared by the data builders.
import { toNumber } from './buildDashboardModel';
import { toFailureTexts } from './buildMemberModel';
import { toReceiptUrl } from './buildPaymentsModel';
import { t as tr } from '../i18n/translate';

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Read a text field; anything that is not text becomes an empty text.
const asText = (value) => (typeof value === 'string' ? value.trim() : '');
// Read an amount; a missing or unreadable value gives null.
const asAmount = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const amount = toNumber(value, Number.NaN);
  return Number.isFinite(amount) ? amount : null;
};

// Build one signup of the queue; "planNames" maps the numeric plan identifier to the display name of the plan.
export function buildRegistration(raw, planNames = {}) {
  const source = isObject(raw) ? raw : {};
  const planId = source.plan;
  const hasPlan = planId !== null && planId !== undefined && planId !== '';
  return {
    id: source.id ?? '',
    fullName: asText(source.full_name) || asText(source.email),
    iqama: asText(source.iqama_number),
    email: asText(source.email),
    phone: asText(source.phone),
    address: asText(source.address),
    age: asAmount(source.age),
    gender: asText(source.gender),
    photoUrl: asText(source.photo_url),
    planName: hasPlan ? planNames[planId] ?? tr(`Plan ${planId}`) : '',
    status: asText(source.status) || 'pending',
    amount: asAmount(source.payment_amount),
    receiptUrl: toReceiptUrl(source.receipt_url),
    createdAt: asText(source.created_at),
  };
}

// Build the six figures of the statistic tiles and the chips.
export function buildRegistrationStats(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    pending: toNumber(source.pending),
    paid: toNumber(source.paid),
    approved: toNumber(source.approved),
    rejected: toNumber(source.rejected),
    todayTotal: toNumber(source.today_total),
    todayPending: toNumber(source.today_pending),
  };
}

// Build the plain payment and identity details of one signup.
export function buildRegistrationDetail(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    address: asText(source.address),
    age: asAmount(source.age),
    gender: asText(source.gender),
    photoUrl: asText(source.photo_url),
    paymentId: asText(source.moyasar_payment_id),
    amount: asAmount(source.payment_amount),
    paymentStatus: asText(source.payment_status),
  };
}

// Build the result of a bulk approval: the two counts and the failures as plain texts.
export function buildBulkApproveResult(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    approved: toNumber(source.approved_count),
    failed: toNumber(source.failed_count),
    failedTexts: toFailureTexts(source.failed, ['detail', 'error', 'reason', 'message']),
  };
}
