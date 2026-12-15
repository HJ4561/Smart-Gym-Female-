// Import the number reader, the form number readers and the form texts.
import { toNumber } from './buildDashboardModel';
import { parseDecimal, parseWhole } from './parseFormNumber';
import { adminShopPromosText } from '../data/admin/shopPromos';
import { readApprovalState } from './readApprovalState';

// Names of the backend fields that belong to the form fields, so the messages of the backend show under the right control.
export const PROMO_FIELD_KEYS = {
  code: 'code',
  description: 'description',
  percent: 'discount_percent',
  maxUses: 'max_uses',
  validFrom: 'valid_from',
  validUntil: 'valid_until',
  active: 'is_active',
};

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Keep the calendar date (YYYY-MM-DD) of a date or date-time text without any time zone conversion; anything else gives null.
function toCalendarDate(value) {
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(typeof value === 'string' ? value.trim() : '');
  return match ? match[1] : null;
}

// Write a YYYY-MM-DD text as a calendar date such as "31 Dec 2026"; the parts are read from the text, so no time zone can shift the day.
export function formatCalendarDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof text === 'string' ? text : '');
  if (!match) return '';
  const [, year, month, day] = match;
  return `${Number(day)} ${adminShopPromosText.months[Number(month) - 1] ?? ''} ${year}`;
}

// Build the plain promo code of the screen from one backend promo code; it never throws for missing or wrongly typed fields.
export function buildShopPromo(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  // A missing limit or an unreadable limit means unlimited uses.
  const maxUses = source.max_uses === null || source.max_uses === undefined ? null : toNumber(source.max_uses, null);
  return {
    id: source.id ?? null,
    code: toText(source.code),
    description: toText(source.description),
    percent: toNumber(source.discount_percent),
    maxUses,
    usedCount: toNumber(source.used_count),
    validFrom: toCalendarDate(source.valid_from),
    validUntil: toCalendarDate(source.valid_until),
    active: source.is_active !== false,
    valid: source.is_valid === true,
    ...readApprovalState(source),
  };
}

// Tell the state of a promo code: "active" while it can be used, "off" when it was switched off, otherwise "ended".
export function getPromoState(promo) {
  if (promo.valid) return 'active';
  if (!promo.active) return 'off';
  return 'ended';
}

// Turn a promo code into the text draft that fills the form fields.
export function buildPromoDraft(promo) {
  if (!promo) return { code: '', description: '', percent: '', maxUses: '', validFrom: '', validUntil: '', active: true };
  return {
    code: promo.code,
    description: promo.description,
    percent: String(promo.percent),
    maxUses: promo.maxUses === null ? '' : String(promo.maxUses),
    validFrom: promo.validFrom ?? '',
    validUntil: promo.validUntil ?? '',
    active: promo.active,
  };
}

// Tell whether a text is a real calendar date in the form YYYY-MM-DD.
function isRealDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return false;
  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

// Check the draft of the promo code form; the code is only checked in create mode.
// The result is { error: { field: text } } or { values }.
export function parsePromoDraft(draft, { mode = 'add' } = {}) {
  const { limits, errors: texts } = adminShopPromosText.form;
  const errors = {};
  const description = draft.description.trim();
  const validFrom = draft.validFrom.trim();
  const validUntil = draft.validUntil.trim();

  // The code is turned to upper case and may only hold letters, digits and hyphens.
  const code = draft.code.toUpperCase();
  if (mode === 'add' && !(/^[A-Z0-9-]+$/.test(code) && code.length >= limits.codeMin && code.length <= limits.codeMax)) errors.code = texts.codeInvalid;

  if (description.length > limits.description) errors.description = texts.descriptionLong;

  // The discount is above zero, at most 100 and has at most two decimals.
  const percent = parseDecimal(draft.percent);
  if (percent === null) errors.percent = texts.percentInvalid;
  else if (percent <= 0 || percent > limits.maxPercent) errors.percent = texts.percentRange;

  // The maximum number of uses is optional; empty means unlimited.
  let maxUses = null;
  if (draft.maxUses.trim() !== '') {
    maxUses = parseWhole(draft.maxUses);
    if (maxUses === null || maxUses < 1) errors.maxUses = texts.maxUsesInvalid;
  }

  // The dates are optional; the end may not be before the start.
  if (validFrom && !isRealDate(validFrom)) errors.validFrom = texts.dateInvalid;
  if (validUntil && !isRealDate(validUntil)) errors.validUntil = texts.dateInvalid;
  if (!errors.validFrom && !errors.validUntil && validFrom && validUntil && validUntil < validFrom) errors.validUntil = texts.untilBeforeFrom;

  if (Object.keys(errors).length) return { error: errors };
  const values = { description, percent, maxUses, validFrom, validUntil, active: Boolean(draft.active) };
  return { values: mode === 'add' ? { code, ...values } : values };
}

// Build the backend body of a promo code from validated values.
// Without an original code the create body is built; with one, only changed fields are included and the code is never sent.
export function buildShopPromoBody(values, original) {
  if (!original) {
    const body = { code: values.code, description: values.description, discount_percent: values.percent, max_uses: values.maxUses, is_active: values.active };
    // Dates are sent only when they are filled.
    if (values.validFrom) body.valid_from = values.validFrom;
    if (values.validUntil) body.valid_until = values.validUntil;
    return body;
  }
  const changes = {};
  if (values.description !== original.description) changes.description = values.description;
  if (values.percent !== original.percent) changes.discount_percent = values.percent;
  if (values.maxUses !== original.maxUses) changes.max_uses = values.maxUses;
  if (values.validFrom && values.validFrom !== original.validFrom) changes.valid_from = values.validFrom;
  if (values.validUntil && values.validUntil !== original.validUntil) changes.valid_until = values.validUntil;
  if (values.active !== original.active) changes.is_active = values.active;
  return changes;
}
