// Import the number converter shared by the data builders.
import { toNumber } from './buildDashboardModel';

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Read a text field; anything that is not text becomes an empty text.
const asText = (value) => (typeof value === 'string' ? value.trim() : '');

// Turn a status code such as "pending_review" into readable text such as "Pending review".
export function humanizeStatus(status) {
  const text = asText(status).replace(/_/g, ' ');
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
}

// Turn a list of failures into plain texts: entries that are text are kept and objects use the first of the given keys that holds a text.
export function toFailureTexts(list, keys = ['detail', 'error', 'message']) {
  if (!Array.isArray(list)) return [];
  return list
    .map((entry) => {
      if (typeof entry === 'string') return entry.trim();
      if (!isObject(entry)) return '';
      const key = keys.find((name) => asText(entry[name]));
      return key ? asText(entry[key]) : '';
    })
    .filter(Boolean);
}

// Build the time that is left on a membership; a missing or wrongly typed object gives null.
function buildTimeRemaining(raw) {
  if (!isObject(raw)) return null;
  return {
    months: toNumber(raw.months),
    days: toNumber(raw.days),
    totalDays: toNumber(raw.total_days_remaining),
    expired: raw.expired === true,
  };
}

// Build one row of the member directory from a list item of the backend; it never throws.
export function buildMemberRow(raw) {
  const source = isObject(raw) ? raw : {};
  const email = asText(source.email);
  return {
    id: source.id ?? '',
    fullName: asText(source.full_name) || email,
    email,
    phone: asText(source.phone),
    isActive: source.is_active !== false,
    plan: asText(source.plan) || null,
    iqama: asText(source.iqama_number),
    expiryDate: asText(source.expiry_date) || null,
    timeRemaining: buildTimeRemaining(source.time_remaining),
    status: asText(source.membership_status) || 'none',
    createdAt: asText(source.created_at),
  };
}

// Build the figures of the filter chips and the header from the statistics answer.
export function buildMemberStats(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    total: toNumber(source.total),
    active: toNumber(source.active),
    expiring: toNumber(source.expiring),
    expired: toNumber(source.expired),
    frozen: toNumber(source.frozen),
    none: toNumber(source.none),
    inactive: toNumber(source.inactive),
    newThisMonth: toNumber(source.new_this_month),
  };
}

// Read the facilities of a member as { name, until }; items that are objects use their name or title.
// "until" is the end of the access of that facility; a facility without its own date ends with the membership.
function buildFacilities(list, membershipExpiry) {
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => {
      if (typeof item === 'string') return { name: item.trim(), until: membershipExpiry };
      if (!isObject(item)) return { name: '', until: '' };
      const own = asText(item.access_until) || asText(item.expires_at) || asText(item.expiry_date) || asText(item.valid_until) || asText(item.until);
      return { name: asText(item.name) || asText(item.title), until: own || membershipExpiry };
    })
    .filter((facility) => facility.name);
}

// Read the recent visits as { checkIn, checkOut, zone }; a visit without a check-in time is skipped, and a visit without a check-out time is still open.
function buildVisits(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(isObject)
    .map((item) => ({ checkIn: asText(item.check_in), checkOut: asText(item.check_out), zone: asText(item.zone) }))
    .filter((visit) => visit.checkIn);
}

// Read the recent payments as plain values; entries without a description are skipped and the amount is kept only when it is a number.
function buildPayments(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(isObject)
    .map((item) => {
      const amount = item.amount === null || item.amount === undefined || item.amount === '' ? null : toNumber(item.amount, Number.NaN);
      return {
        title: asText(item.description) || asText(item.title),
        amount: Number.isFinite(amount) ? amount : null,
        status: asText(item.status),
        date: asText(item.date) || asText(item.created_at) || asText(item.paid_at),
      };
    })
    .filter((payment) => payment.title);
}

// Build the member file: the row, the pass and the visit count, the facilities, the recent payments and the recent visits; unknown parts are skipped.
export function buildMemberFile(raw) {
  const source = isObject(raw) ? raw : {};
  const membership = isObject(source.membership) ? source.membership : {};
  const visitCount = membership.total_check_ins;
  return {
    row: buildMemberRow(source),
    passId: asText(membership.pass_id),
    // The number of visits is kept only when the backend sends a number.
    visitCount: typeof visitCount === 'number' && Number.isFinite(visitCount) ? visitCount : null,
    facilities: buildFacilities(source.facilities, asText(source.expiry_date)),
    payments: buildPayments(Array.isArray(source.recent_payments) ? source.recent_payments : source.payments),
    visits: buildVisits(source.recent_visits),
  };
}

// Build the request body of one member action (extend, freeze, unfreeze, message, reset_password, reset_2fa, deactivate or reactivate).
export function buildMemberActionBody(action, values = {}) {
  if (action === 'extend') {
    const body = { action, months: Number(values.months), payment: values.payment };
    // A complimentary extension carries no money.
    if (values.payment !== 'complimentary') body.amount = Number(values.amount);
    const note = asText(values.note);
    if (note) body.note = note;
    return body;
  }
  if (action === 'freeze') return { action, days: Number(values.days) };
  if (action === 'message') return { action, title: asText(values.title), message: asText(values.message) };
  return { action };
}
