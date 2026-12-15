// Import the error class thrown by the HTTP client.
import { ApiError } from '../api/httpClient';

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Read a text field; anything that is not text becomes an empty text.
const asText = (value) => (typeof value === 'string' ? value.trim() : '');
// Read a list of texts; anything else gives an empty list and entries that are not text are dropped.
const asTextList = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim()) : []);
// Read a count; anything that is not a finite number gives the fallback.
const asCount = (value, fallback = 0) => (typeof value === 'number' && Number.isFinite(value) ? value : fallback);

// Turn the answer of a sign-in call (login, code verification or set-up confirmation) into one of four shapes:
// a finished session, a request for a code, a request to set 2-step verification up, or an unknown answer. It never throws.
export function buildSignInOutcome(raw) {
  const source = isObject(raw) ? raw : {};

  // A finished sign-in carries both tokens and the user.
  if (asText(source.access) && asText(source.refresh) && isObject(source.user)) {
    return {
      kind: 'session',
      access: source.access,
      refresh: source.refresh,
      user: source.user,
      deviceToken: asText(source.device_token),
      trustedDays: typeof source.trusted_days === 'number' && Number.isFinite(source.trusted_days) ? source.trusted_days : null,
      backupCodes: asTextList(source.backup_codes),
    };
  }

  // The backend asks for a code of an account that already uses 2-step verification.
  if (source.two_factor === 'verify') {
    return {
      kind: 'verify',
      ticket: asText(source.ticket),
      method: asText(source.method),
      emailHint: asText(source.email_hint),
      backupCodesLeft: asCount(source.backup_codes_left),
      detail: asText(source.detail),
    };
  }

  // The backend forces an account to set 2-step verification up before the sign-in can finish.
  if (source.two_factor === 'setup') {
    return {
      kind: 'setup',
      ticket: asText(source.ticket),
      methods: asTextList(source.methods),
      emailAvailable: source.email_available === true,
      emailHint: asText(source.email_hint),
      detail: asText(source.detail),
    };
  }

  return { kind: 'unknown' };
}

// Tell whether a failed sign-in step means that the ticket is gone (expired or unknown) and return the sentence to show, or an empty text when the failure is something else.
// Such a failure names the ticket field or answers with the status "not found" or "gone".
export function describeExpiredTicket(error, fallback = '') {
  if (!(error instanceof ApiError)) return '';
  const ticketMessages = error.fieldErrors?.ticket;
  const namesTicket = Array.isArray(ticketMessages) ? ticketMessages.length > 0 : typeof ticketMessages === 'string' && ticketMessages.length > 0;
  if (!namesTicket && error.status !== 404 && error.status !== 410) return '';
  const fieldSentence = Array.isArray(ticketMessages) ? String(ticketMessages[0] ?? '') : String(ticketMessages ?? '');
  return error.detail || fieldSentence || fallback;
}
