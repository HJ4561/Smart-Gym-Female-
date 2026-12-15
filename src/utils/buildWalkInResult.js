// Import the number reader shared by the data builders.
import { toNumber } from './buildDashboardModel';

// Read a text field; anything that is not text becomes an empty text.
const readText = (value) => (typeof value === 'string' ? value.trim() : '');

// Build the price of the quote answer; the amount may arrive under several names, and no readable amount gives null.
export function buildWalkInQuote(raw) {
  if (raw === null || typeof raw !== 'object') return { amount: null };
  const candidate = [raw.amount, raw.total, raw.total_amount, raw.price].find((value) => value !== undefined && value !== null && value !== '');
  const amount = toNumber(candidate, Number.NaN);
  return { amount: Number.isFinite(amount) ? amount : null };
}

// Build the model of the success card from the answer that follows a created walk-in.
export function buildWalkInResult(raw) {
  const source = raw !== null && typeof raw === 'object' ? raw : {};
  const user = source.user !== null && typeof source.user === 'object' ? source.user : {};
  const membership = source.membership !== null && typeof source.membership === 'object' ? source.membership : {};
  const amount = toNumber(source.amount, Number.NaN);
  return {
    detail: readText(source.detail),
    member: { id: user.id ?? null, email: readText(user.email), fullName: readText(user.full_name) },
    membership: { id: membership.id ?? null, status: readText(membership.status), passId: readText(membership.pass_id), startDate: readText(membership.start_date), expiryDate: readText(membership.expiry_date) },
    amount: Number.isFinite(amount) ? amount : null,
    payment: readText(source.payment),
  };
}
