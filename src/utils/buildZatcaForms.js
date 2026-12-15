// Import the field map of the seller settings, the shared number readers, the company rules and the texts.
import { SETTINGS_FIELD_MAP } from './buildZatcaModel';
import { parseDecimal } from './parseFormNumber';
import { EMPTY_COMPANY_VALUES, companySchema } from '../schemas/companySchema';
import { adminZatcaText } from '../data/admin/zatca';

// Longest English or Arabic seller name, longest Arabic address and longest reason or description of a debit note.
export const SELLER_NAME_MAX = 120;
export const ADDRESS_MAX = 300;
export const DEBIT_TEXT_MAX = 200;

// Messages of the seller form and of the debit note form.
const sellerErrors = adminZatcaText.setup.seller.errors;
const debitErrors = adminZatcaText.invoices.debitForm.errors;

// Read a value of a draft as trimmed text.
const text = (value) => (typeof value === 'string' ? value.trim() : '');
// Tell whether a text is made of exactly the given number of digits.
const hasDigits = (value, length) => new RegExp(`^\\d{${length}}$`).test(value);

// Turn the seller settings of the status into the draft of the form: every value is a text.
export function buildSettingsDraft(settings) {
  const source = typeof settings === 'object' && settings !== null ? settings : {};
  return Object.fromEntries(Object.keys(SETTINGS_FIELD_MAP).map((name) => [name, source[name] === null || source[name] === undefined ? '' : String(source[name])]));
}

// Check the draft of the seller form; the fields in "locked" are not checked and not returned.
// The answer is { values } with the trimmed texts, or { error } with one message per broken field.
export function parseSettingsDraft(draft, { locked = [] } = {}) {
  const source = typeof draft === 'object' && draft !== null ? draft : {};
  const lockedNames = new Set(locked.map((backendName) => Object.keys(SETTINGS_FIELD_MAP).find((name) => SETTINGS_FIELD_MAP[name] === backendName)).filter(Boolean));
  const values = {};
  const error = {};
  Object.keys(SETTINGS_FIELD_MAP).forEach((name) => {
    if (lockedNames.has(name)) return;
    const value = text(source[name]);
    values[name] = value;
    let message = '';
    if (name === 'sellerNameEn') message = value === '' ? sellerErrors.sellerName : value.length > SELLER_NAME_MAX ? sellerErrors.sellerNameLength : '';
    else if (name === 'sellerNameAr') message = value.length > SELLER_NAME_MAX ? sellerErrors.sellerNameLength : '';
    else if (name === 'vatNumber') message = /^3\d{13}3$/.test(value) ? '' : sellerErrors.vatNumber;
    else if (name === 'crn') message = value === '' || hasDigits(value, 10) ? '' : sellerErrors.crn;
    else if (name === 'buildingNumber') message = hasDigits(value, 4) ? '' : sellerErrors.buildingNumber;
    else if (name === 'additionalNumber') message = value === '' || hasDigits(value, 4) ? '' : sellerErrors.additionalNumber;
    else if (name === 'postalCode') message = hasDigits(value, 5) ? '' : sellerErrors.postalCode;
    else if (name === 'vatRate') {
      const rate = parseDecimal(value, { maxDecimals: 2 });
      message = rate !== null && rate <= 100 ? '' : sellerErrors.vatRate;
    } else if (name === 'addressAr') message = value.length > ADDRESS_MAX ? sellerErrors.addressLength : '';
    if (message) error[name] = message;
  });
  return Object.keys(error).length > 0 ? { error } : { values };
}

// Tell whether a typed VAT rate and the saved rate are the same number.
function sameRate(typed, saved) {
  const rate = parseDecimal(typed, { maxDecimals: 2 });
  return rate !== null && saved !== null && saved !== undefined && rate === saved;
}

// Build the body of the save request: only the fields whose value differs from the saved settings, with the names of the backend.
// The VAT rate is sent as a number; an optional field that was emptied is sent as an empty text.
export function buildSettingsChanges(values, original) {
  const source = typeof values === 'object' && values !== null ? values : {};
  const saved = buildSettingsDraft(original);
  const changes = {};
  Object.entries(SETTINGS_FIELD_MAP).forEach(([name, backendName]) => {
    if (!(name in source)) return;
    const value = text(source[name]);
    if (name === 'vatRate') {
      if (sameRate(value, original?.vatRate)) return;
      if (value === saved.vatRate) return;
      const rate = parseDecimal(value, { maxDecimals: 2 });
      changes[backendName] = rate === null ? value : rate;
      return;
    }
    if (value !== saved[name]) changes[backendName] = value;
  });
  return changes;
}

// Tell whether the draft differs from the saved settings, leaving out the locked fields.
export function hasSettingsChanges(draft, original, { locked = [] } = {}) {
  const lockedBackend = new Set(locked);
  const open = Object.fromEntries(Object.entries(typeof draft === 'object' && draft !== null ? draft : {}).filter(([name]) => !lockedBackend.has(SETTINGS_FIELD_MAP[name])));
  return Object.keys(buildSettingsChanges(open, original)).length > 0;
}

// Empty draft of the debit note form; the money is collected in cash unless the administrator picks the card terminal.
export function buildDebitDraft() {
  return { amount: '', reason: '', description: '', collectedWith: 'cash' };
}

// Check the draft of the debit note form: the amount is greater than 0 with at most two decimals, the reason is filled in.
// The answer is { values } or { error } with one message per broken field.
export function parseDebitDraft(draft) {
  const source = typeof draft === 'object' && draft !== null ? draft : {};
  const amount = parseDecimal(source.amount, { maxDecimals: 2 });
  const reason = text(source.reason);
  const description = text(source.description);
  const error = {};
  if (amount === null || amount <= 0) error.amount = debitErrors.amount;
  if (reason === '') error.reason = debitErrors.reason;
  else if (reason.length > DEBIT_TEXT_MAX) error.reason = debitErrors.reasonLength;
  if (description.length > DEBIT_TEXT_MAX) error.description = debitErrors.descriptionLength;
  if (Object.keys(error).length > 0) return { error };
  const collectedWith = source.collectedWith === 'card_terminal' ? 'card_terminal' : 'cash';
  return { values: { amount: amount.toFixed(2), reason, description, collectedWith } };
}

// Build the body of the debit note request; the amount is decimal text and the description is left out when it is empty.
export function buildDebitBody(values) {
  const source = typeof values === 'object' && values !== null ? values : {};
  const amount = parseDecimal(source.amount, { maxDecimals: 2 });
  const description = text(source.description);
  return {
    amount: amount === null ? text(source.amount) : amount.toFixed(2),
    reason: text(source.reason),
    ...(description ? { description } : {}),
    collected_with: source.collectedWith === 'card_terminal' ? 'card_terminal' : 'cash',
  };
}

// Read the one-time code: spaces are ignored and only digits are accepted. The answer is { value } or { error }.
export function parseOtp(input) {
  const value = typeof input === 'string' ? input.replace(/\s+/g, '') : '';
  return /^\d+$/.test(value) ? { value } : { error: adminZatcaText.setup.goLive.otp.error };
}

// Build the body that starts the connection of a device; the production confirmation is only sent for the production environment.
export function buildOnboardingBody(draft) {
  const source = typeof draft === 'object' && draft !== null ? draft : {};
  const environment = text(source.environment);
  return {
    environment,
    b2b: source.b2b !== false,
    ...(environment === 'production' && source.confirmProduction === true ? { confirm_production: true } : {}),
  };
}

// Empty values of the company form of the administrator.
export const EMPTY_ZATCA_COMPANY = { ...EMPTY_COMPANY_VALUES };

// Check the values of the company form with the same rules as the member form.
// The answer is { values } with the checked values of the form, or { error } with one message per broken field.
export function parseCompanyValues(values) {
  const result = companySchema.safeParse(values);
  if (result.success) return { values: result.data };
  const error = {};
  result.error.issues.forEach((issue) => {
    const name = issue.path[0];
    if (typeof name === 'string' && !error[name]) error[name] = issue.message;
  });
  return { error };
}

// Check a chosen logo file by type and size and return the message of the first broken rule, or an empty text when the file is allowed.
export function validateLogoFile(file) {
  const { allowedTypes, maxBytes, errors } = adminZatcaText.setup.logo;
  if (!file) return '';
  if (!allowedTypes.includes(file.type)) return errors.type;
  if (file.size > maxBytes) return errors.size;
  return '';
}
