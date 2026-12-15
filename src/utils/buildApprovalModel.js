// Import the helper that turns a backend code into readable text and the moment formatter.
import { humanizeCode } from './humanizeCode';
import { formatMoment } from './formatMoment';

// Longest text shown for one value inside a list card; longer values end with an ellipsis.
const PREVIEW_LENGTH = 90;
// Number of changed fields that a list card shows before it summarises the rest.
export const PREVIEW_FIELDS = 3;
// Text shown for a value that is empty.
const EMPTY = '—';

// Tell whether a value is a plain object.
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// Tell whether a field belongs to the Arabic copy of a text; the website is English only, so those fields are not shown.
const isArabicField = (field) => /_ar$/.test(field);

// Turn a value into readable text: empty values give a dash, booleans Yes or No, lists their items and objects a short count.
export function formatApprovalValue(value) {
  if (value === null || value === undefined || value === '') return EMPTY;
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) {
    if (value.length === 0) return EMPTY;
    // A list of plain values is joined; a list of objects is only counted.
    return value.every((item) => !isObject(item) && !Array.isArray(item)) ? value.map((item) => formatApprovalValue(item)).join(', ') : `${value.length} ${value.length === 1 ? 'item' : 'items'}`;
  }
  if (isObject(value)) {
    const count = Object.keys(value).length;
    return count === 0 ? EMPTY : `${count} ${count === 1 ? 'field' : 'fields'}`;
  }
  return String(value);
}

// Shorten a text for a list card.
const preview = (text) => (text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH)}…` : text);

// Read the name of a person that the backend sends as an object, a name or nothing.
function readPerson(value) {
  if (isObject(value)) return { name: String(value.name ?? ''), role: String(value.role ?? '') };
  return { name: typeof value === 'string' ? value : '', role: '' };
}

// Build one request of the queue from the answer of the backend; a value that is not an object gives null.
export function buildApproval(raw) {
  if (!isObject(raw) || raw.id === undefined || raw.id === null) return null;
  const submitter = readPerson(raw.submitted_by);
  const changes = (Array.isArray(raw.changes) ? raw.changes : [])
    .filter((change) => isObject(change) && typeof change.field === 'string' && !isArabicField(change.field))
    .map((change) => ({ field: change.field, label: humanizeCode(change.field), before: preview(formatApprovalValue(change.before)), after: preview(formatApprovalValue(change.after)) }));
  return {
    id: raw.id,
    type: String(raw.type ?? ''),
    typeLabel: String(raw.type_label ?? humanizeCode(String(raw.type ?? '').replace('.', ' '))),
    kind: String(raw.kind ?? ''),
    kindLabel: String(raw.kind_label ?? humanizeCode(raw.kind)),
    status: String(raw.status ?? 'pending'),
    summary: String(raw.summary ?? ''),
    exists: raw.exists !== false,
    submitterName: submitter.name,
    submitterRole: submitter.role,
    reviewerName: readPerson(raw.reviewed_by).name,
    reviewNote: String(raw.review_note ?? ''),
    createdAt: formatMoment(raw.created_at),
    reviewedAt: formatMoment(raw.reviewed_at),
    changes,
  };
}

// Build the answer of the queue: the requests of the page, the number of pages, the total and the kinds of requests for the type filter.
export function buildApprovalList(raw) {
  const source = isObject(raw) ? raw : {};
  const items = (Array.isArray(source.results) ? source.results : []).map(buildApproval).filter(Boolean);
  const types = (Array.isArray(source.types) ? source.types : [])
    .filter((type) => isObject(type) && typeof type.value === 'string')
    .map((type) => ({ value: type.value, label: String(type.label ?? type.value) }));
  const count = Number.isFinite(source.count) ? source.count : items.length;
  return { items, count, page: Number.isFinite(source.page) ? source.page : 1, pages: Math.max(1, Number.isFinite(source.pages) ? source.pages : 1), types, coursesWaiting: Number.isFinite(source.courses_waiting) ? source.courses_waiting : 0 };
}

// Build the number of waiting requests from the answer of the counts endpoint.
export function buildApprovalCounts(raw) {
  const total = Number(isObject(raw) ? raw.total : 0);
  return { total: Number.isFinite(total) && total > 0 ? total : 0 };
}

// Read the names of the fields the administrator may edit; the backend sends a list of names or an object keyed by name.
function readEditable(value) {
  if (Array.isArray(value)) return new Set(value.filter((field) => typeof field === 'string'));
  if (isObject(value)) return new Set(Object.keys(value).filter((field) => value[field]));
  return new Set();
}

// Build the rows of the comparison table of one request: the live value next to the proposed one.
// A row is "changed" when the request proposes a value for it, and "editable" when the request is waiting and the backend allows editing it.
export function buildApprovalDetail(raw, { waiting = false } = {}) {
  const source = isObject(raw) ? raw : {};
  const current = isObject(source.current) ? source.current : {};
  const payload = isObject(source.payload) ? source.payload : {};
  const editable = readEditable(source.editable);
  const fields = [...new Set([...Object.keys(current), ...Object.keys(payload)])].filter((field) => !isArabicField(field));
  const rows = fields.map((field) => {
    const proposes = Object.prototype.hasOwnProperty.call(payload, field);
    const proposed = payload[field];
    const isPlain = proposed === null || ['string', 'number'].includes(typeof proposed);
    return {
      field,
      label: humanizeCode(field),
      live: formatApprovalValue(current[field]),
      proposed: proposes ? formatApprovalValue(proposed) : EMPTY,
      changed: proposes,
      // Only plain text and numbers can be edited in an input.
      editable: waiting && proposes && editable.has(field) && isPlain,
      numeric: typeof proposed === 'number',
      input: proposes && isPlain && proposed !== null ? String(proposed) : '',
    };
  });
  return { rows, hasProposal: rows.some((row) => row.changed) };
}

// Build the body of the approval: only the values the administrator changed, numbers kept as numbers.
export function buildApprovalPayload(rows, edits) {
  const payload = {};
  rows.forEach((row) => {
    if (!row.editable || edits[row.field] === undefined || edits[row.field] === row.input) return;
    const text = edits[row.field].trim();
    payload[row.field] = row.numeric && text !== '' && Number.isFinite(Number(text)) ? Number(text) : text;
  });
  return payload;
}
