// Import the configuration of the backend address, the company builder of the member side and the shared helpers.
import { apiConfig } from '../config/apiConfig';
import { GYM_TIME_ZONE } from '../constants/gymTime';
import { buildCompany } from './buildCompaniesModel';
import { humanizeCode } from './humanizeCode';
import { adminZatcaText } from '../data/admin/zatca';

// Names of the seller settings in the form (camelCase) mapped to the names of the backend.
export const SETTINGS_FIELD_MAP = {
  sellerNameEn: 'seller_name_en',
  sellerNameAr: 'seller_name_ar',
  vatNumber: 'vat_number',
  crn: 'crn',
  street: 'street',
  buildingNumber: 'building_number',
  additionalNumber: 'additional_number',
  district: 'district',
  city: 'city',
  postalCode: 'postal_code',
  branchName: 'branch_name',
  businessCategory: 'business_category',
  vatRate: 'vat_rate',
  addressAr: 'address_ar',
};

// The six compliance checks in the fixed order in which the page shows them.
export const CHECK_KEYS = ['standard invoice', 'standard credit', 'standard debit', 'simplified invoice', 'simplified credit', 'simplified debit'];

// Statuses of a document and the tone of the pill that shows each of them.
const STATUS_TONES = { reported: 'success', cleared: 'success', pending: 'neutral', late: 'warning', rejected: 'danger' };

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Convert a value into trimmed text; texts and finite numbers are accepted, anything else becomes an empty string.
function toText(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return typeof value === 'string' ? value.trim() : '';
}
// Convert a number or a numeric text into a number; anything else gives the fallback.
function toNumber(value, fallback = null) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
  if (typeof value === 'string' && value.trim() !== '') {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }
  return fallback;
}
// Read a whole number; anything else gives zero.
const toCount = (value) => {
  const number = toNumber(value, 0);
  return Number.isFinite(number) ? number : 0;
};
// Read an identifier that is a whole number or a non-empty text; anything else gives null.
function toId(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}
// Read a list of items; anything else gives an empty list.
const toList = (value) => (Array.isArray(value) ? value : []);

// Read a list of messages exactly as the backend sent them: texts are kept, an object with a "message" or "detail" text gives that text.
function toMessages(value) {
  const source = typeof value === 'string' ? [value] : toList(value);
  return source
    .map((item) => (isObject(item) ? toText(item.message) || toText(item.detail) || toText(item.text) : toText(item)))
    .filter(Boolean);
}

// Turn an address of the backend into an address a browser can open: an address that starts with a single slash is joined to the host of the API.
export function resolveZatcaMediaUrl(value) {
  const text = toText(value);
  if (!text) return '';
  if (text.startsWith('/') && !text.startsWith('//')) {
    try {
      return `${new URL(apiConfig.baseUrl).origin}${text}`;
    } catch {
      return text;
    }
  }
  return text;
}

// Formatter of a calendar date on the clock of the gym, for example "4 Mar 2027".
const dateFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: GYM_TIME_ZONE, day: 'numeric', month: 'short', year: 'numeric' });

// Format a date-time text as a calendar date; an unreadable value gives an empty text.
export function formatZatcaDate(value) {
  const time = typeof value === 'string' ? Date.parse(value) : Number.NaN;
  return Number.isNaN(time) ? '' : dateFormatter.format(new Date(time));
}

// Formatter of a date with its time on the clock of the gym, for example "12 Nov 2026, 15:25".
const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: GYM_TIME_ZONE, day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

// Format a date-time text as a date with its time; an unreadable value gives an empty text.
export function formatZatcaDateTime(value) {
  const time = typeof value === 'string' ? Date.parse(value) : Number.NaN;
  if (Number.isNaN(time)) return '';
  const parts = Object.fromEntries(dateTimeFormatter.formatToParts(new Date(time)).map((part) => [part.type, part.value]));
  return `${parts.day} ${parts.month} ${parts.year}, ${parts.hour}:${parts.minute}`;
}

// Build the six counters of the invoice log; a missing counter is zero.
export function buildZatcaSummary(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    pending: toCount(source.pending),
    late: toCount(source.late),
    rejected: toCount(source.rejected),
    reported: toCount(source.reported),
    cleared: toCount(source.cleared),
    withWarnings: toCount(source.with_warnings),
  };
}

// Build the seller details of the gym; the VAT rate is a number or null.
function buildSettings(raw) {
  const source = isObject(raw) ? raw : {};
  const settings = {};
  Object.entries(SETTINGS_FIELD_MAP).forEach(([name, backendName]) => {
    settings[name] = name === 'vatRate' ? toNumber(source[backendName]) : toText(source[backendName]);
  });
  return settings;
}

// Build a device (the active one, the one being connected or an archived one); the secrets are only "set" or "not set" and become flags.
function buildDevice(raw) {
  if (!isObject(raw)) return null;
  return {
    id: toId(raw.id),
    environment: toText(raw.environment),
    environmentLabel: toText(raw.environment_label) || humanizeCode(toText(raw.environment)),
    status: toText(raw.status),
    commonName: toText(raw.common_name),
    serial: toText(raw.serial),
    keySet: raw.private_key === 'set',
    complianceSet: raw.compliance_certificate === 'set',
    productionSet: raw.production_certificate === 'set',
    invoiceTypes: toText(raw.invoice_types),
    b2b: raw.b2b === true,
    checksPassed: raw.checks_passed === true,
    certificateIssuer: toText(raw.certificate_issuer),
    certificateExpiresAt: toText(raw.certificate_expires_at),
    certificateDaysLeft: toNumber(raw.certificate_days_left),
    certificateExpiring: raw.certificate_expiring === true,
    lastIcv: toNumber(raw.last_icv),
    createdAt: toText(raw.created_at),
    activatedAt: toText(raw.activated_at),
    archivedAt: toText(raw.archived_at),
  };
}

// Build the list of compliance checks: the six known checks in the fixed order, then any other check the backend sent.
function buildChecks(raw) {
  const source = isObject(raw) ? raw : {};
  const known = CHECK_KEYS.filter((key) => isObject(source[key]));
  const extra = Object.keys(source).filter((key) => !CHECK_KEYS.includes(key) && isObject(source[key]));
  return [...known, ...extra].map((key) => ({
    key,
    label: adminZatcaText.setup.goLive.checks.checkNames[key] ?? humanizeCode(key),
    ok: source[key].ok === true,
    status: toText(source[key].status),
    warnings: toMessages(source[key].warnings),
    errors: toMessages(source[key].errors),
  }));
}

// Build the whole status object of the e-invoicing setup; it never throws, whatever the backend sends.
export function buildZatcaStatus(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    settings: buildSettings(source.settings),
    logoUrl: resolveZatcaMediaUrl(source.logo_url),
    enabled: source.enabled === true,
    enabledAt: toText(source.enabled_at),
    environment: toText(source.environment),
    environmentLabel: toText(source.environment_label) || humanizeCode(toText(source.environment)),
    testMode: source.test_mode === true,
    lockedFields: toList(source.locked_fields).filter((field) => typeof field === 'string'),
    problems: source.problems ?? null,
    encryptionKeySet: source.encryption_key_set === true,
    cronSecretSet: source.cron_secret_set === true,
    live: source.live === true,
    b2b: source.b2b === true,
    device: buildDevice(source.device),
    onboarding: buildDevice(source.onboarding),
    archivedDevices: toList(source.archived_devices).map(buildDevice).filter(Boolean),
    checks: buildChecks(source.compliance_checks),
    summary: buildZatcaSummary(source.summary),
    environments: toList(source.environments)
      .filter((item) => isObject(item) && toText(item.value))
      .map((item) => ({ value: toText(item.value), label: toText(item.label) || humanizeCode(toText(item.value)), legal: item.legal === true })),
    sandboxOtp: toText(source.sandbox_otp),
    sandboxVat: toText(source.sandbox_vat),
  };
}

// Tell which go-live step is current (1 to 5) from the device that is being connected.
export function deriveOnboardingStep(status) {
  const onboarding = isObject(status) ? status.onboarding : null;
  if (!isObject(onboarding)) return 1;
  if (!onboarding.complianceSet) return 2;
  if (onboarding.productionSet) return 5;
  if (onboarding.checksPassed) return 4;
  return 3;
}

// Tell which of the six steps of the go-live page is current.
// Without a device that is being connected the page follows "stage" (1 to 3: choose, check the details, create the device); with one, the backend decides.
export function deriveUiStep(status, stage = 1) {
  const onboarding = isObject(status) ? status.onboarding : null;
  if (!isObject(onboarding)) return stage;
  const step = deriveOnboardingStep(status);
  if (step === 2) return 4;
  if (step === 5) return 6;
  return 5;
}

// Collect the lines of the "problems" part: a text gives "key: text", a list of texts gives its texts, anything else is skipped.
function problemLines(problems) {
  if (Array.isArray(problems)) return problems.filter((item) => typeof item === 'string' && item.trim() !== '').map((item) => item.trim());
  if (!isObject(problems)) return [];
  return Object.entries(problems).flatMap(([key, value]) => {
    if (typeof value === 'string' && value.trim() !== '') return [`${key}: ${value.trim()}`];
    if (Array.isArray(value)) return value.filter((item) => typeof item === 'string' && item.trim() !== '').map((item) => item.trim());
    return [];
  });
}

// List the things that need the attention of the administrator, each as one line of text.
export function buildAttentionItems(status) {
  if (!isObject(status)) return [];
  const { attention } = adminZatcaText.overview;
  const items = problemLines(status.problems);
  const device = isObject(status.device) ? status.device : null;
  if (device?.certificateExpiring) {
    items.push(typeof device.certificateDaysLeft === 'number' ? attention.certificateExpiring(device.certificateDaysLeft) : attention.certificateExpiringSoon);
  }
  if (device && !device.checksPassed) items.push(attention.checksFailed);
  if (status.enabled === true && !device) items.push(attention.noDevice);
  return items;
}

// Build one row of the invoice log.
export function buildZatcaDocument(raw) {
  if (!isObject(raw)) return null;
  const id = toId(raw.id);
  if (id === null) return null;
  const status = toText(raw.status);
  return {
    id,
    number: toText(raw.number),
    docType: toText(raw.doc_type),
    docTypeLabel: toText(raw.doc_type_label) || humanizeCode(toText(raw.doc_type)),
    icv: toNumber(raw.icv),
    issuedAt: toText(raw.issued_at),
    customerName: toText(raw.customer_name),
    net: toNumber(raw.net),
    vat: toNumber(raw.vat),
    total: toNumber(raw.total),
    status,
    statusLabel: toText(raw.status_label) || humanizeCode(status),
    tone: STATUS_TONES[status] ?? 'muted',
    attempts: toCount(raw.attempts),
    nextAttemptAt: toText(raw.next_attempt_at),
    lastError: toText(raw.last_error),
    hasWarnings: raw.has_warnings === true,
    reportedAt: toText(raw.reported_at),
    environment: toText(raw.environment),
    test: raw.test === true,
    standard: raw.standard === true,
    buyer: toText(raw.buyer),
    original: toText(raw.original),
    late: raw.late === true,
  };
}

// Build one page of the invoice log.
export function buildZatcaDocuments(raw) {
  const list = Array.isArray(raw) ? raw : toList(raw?.results);
  const items = list.map(buildZatcaDocument).filter(Boolean);
  return {
    items,
    count: Number.isFinite(raw?.count) ? raw.count : items.length,
    hasNext: Boolean(raw?.next),
    hasPrevious: Boolean(raw?.previous),
  };
}

// Build the linked credit and debit notes; only objects with a number and a total are kept.
function buildLinkedNotes(value) {
  return toList(value)
    .filter(isObject)
    .map((item) => ({ number: toText(item.number), total: toNumber(item.total) }))
    .filter((item) => item.number !== '' && item.total !== null);
}

// Build the detail of one document: the row fields plus the lines, the totals and the messages of ZATCA.
export function buildZatcaDocumentDetail(raw) {
  const base = buildZatcaDocument(raw);
  if (!base) return null;
  return {
    ...base,
    uuid: toText(raw.uuid),
    invoiceHash: toText(raw.invoice_hash),
    pih: toText(raw.pih),
    qr: toText(raw.qr),
    lines: toList(raw.lines)
      .filter(isObject)
      .map((line) => ({ name: toText(line.name), qty: toNumber(line.qty), unitNet: toNumber(line.unit_net), net: toNumber(line.net), vat: toNumber(line.vat) })),
    rounding: toNumber(raw.rounding, 0),
    vatRate: toNumber(raw.vat_rate),
    paymentLabel: toText(raw.payment_label),
    reason: toText(raw.reason),
    warnings: toMessages(raw.warnings),
    errors: toMessages(raw.errors),
    transactionId: toText(raw.transaction_id),
    registrationId: toText(raw.registration_id),
    buyerDetails: isObject(raw.buyer_details) ? raw.buyer_details : null,
    hasClearedCopy: raw.has_cleared_copy === true,
    creditNotes: buildLinkedNotes(raw.credit_notes),
    notes: buildLinkedNotes(raw.notes),
    printUrl: resolveZatcaMediaUrl(raw.print_url),
  };
}

// Read the name of a person or a device that the backend may send as a text or as an object.
function readName(value) {
  if (isObject(value)) return toText(value.name) || toText(value.full_name) || toText(value.common_name) || toText(value.email);
  return toText(value);
}

// Describe the detail of an event in one line: at most four pairs "key: value", only for texts and numbers.
function buildDetailLine(detail) {
  if (!isObject(detail)) return '';
  return Object.entries(detail)
    .filter(([, value]) => (typeof value === 'string' && value.trim() !== '') || (typeof value === 'number' && Number.isFinite(value)))
    .slice(0, 4)
    .map(([key, value]) => `${key}: ${typeof value === 'string' ? value.trim() : value}`)
    .join(' · ');
}

// Build one event of the activity list.
export function buildZatcaEvent(raw) {
  if (!isObject(raw)) return null;
  const action = toText(raw.action);
  return {
    id: toId(raw.id) ?? `${action}-${toText(raw.created_at)}`,
    action,
    actionLabel: humanizeCode(action),
    detailLine: buildDetailLine(raw.detail),
    createdAt: toText(raw.created_at),
    actor: readName(raw.actor),
    device: readName(raw.device),
  };
}

// Build the activity list, newest first; an event without a readable time goes last.
export function buildZatcaEvents(raw) {
  const list = Array.isArray(raw) ? raw : toList(raw?.results);
  const time = (event) => {
    const value = Date.parse(event.createdAt);
    return Number.isNaN(value) ? -Infinity : value;
  };
  return list
    .map(buildZatcaEvent)
    .filter(Boolean)
    .map((event, index) => ({ event, index }))
    .sort((a, b) => time(b.event) - time(a.event) || a.index - b.index)
    .map(({ event }) => event);
}

// Build a company of the admin list: the fields of the member side plus the member the company belongs to.
export function buildZatcaCompany(raw) {
  const company = buildCompany(raw);
  if (!company) return null;
  return { ...company, ownerId: toId(raw.owner_id), ownerName: toText(raw.owner_name) };
}

// Build the list of companies.
export function buildZatcaCompanies(raw) {
  const list = Array.isArray(raw) ? raw : toList(raw?.results ?? raw?.companies);
  return list.map(buildZatcaCompany).filter(Boolean);
}

// Build the answer of "retry waiting invoices": four counters and the new counters of the log, when the backend sent them.
export function buildRetryResult(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    sent: toCount(source.sent),
    reported: toCount(source.reported),
    waiting: toCount(source.waiting),
    rejected: toCount(source.rejected),
    summary: isObject(source.summary) ? buildZatcaSummary(source.summary) : null,
  };
}
