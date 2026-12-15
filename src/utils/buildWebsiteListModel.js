// Import the shared number converter, the text converter of codes and the texts of the lists.
import { toNumber } from './buildDashboardModel';
import { humanizeCode } from './humanizeCode';
import { checkField } from './fieldRules';
import { adminWebsiteListsText } from '../data/admin/websiteLists';

// Letters, numbers and dashes: the only characters that a web address (slug) may hold.
const SLUG_PATTERN = /^[A-Za-z0-9-]+$/;

// Input rules of the fields that are not free text: a calendar date and a whole number of minutes.
const FIELD_RULES = {
  date: { kind: 'date' },
  integer: { kind: 'integer', maxLength: 3, min: 1, max: 999 },
};

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Tell whether a value is a plain object (not null and not a list).
const isPlainObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

// Turn one choice of a field into { value, label }; a choice can be a text, a { value, label } object or a [value, label] pair.
function buildChoice(raw) {
  if (typeof raw === 'string' || typeof raw === 'number') return { value: String(raw), label: String(raw) };
  if (Array.isArray(raw) && raw.length > 0) return { value: String(raw[0]), label: String(raw[1] ?? raw[0]) };
  if (isPlainObject(raw) && raw.value !== undefined && raw.value !== null) return { value: String(raw.value), label: toText(raw.label) || String(raw.value) };
  return null;
}

// Build one field of a collection schema; a field without a name is skipped.
function buildField(raw) {
  if (!isPlainObject(raw)) return null;
  const name = toText(raw.name);
  if (!name) return null;
  return {
    name,
    label: toText(raw.label) || humanizeCode(name),
    type: toText(raw.type) || 'text',
    i18n: raw.i18n === true,
    required: raw.required === true,
    choices: (Array.isArray(raw.choices) ? raw.choices : []).map(buildChoice).filter(Boolean),
    maxLength: toNumber(raw.max_length, 0),
  };
}

// Tell which kind of control a field needs: a list of choices, a calendar date, a whole number or free text.
// The kind follows the type that the backend declares; the names of the publish date and the reading time cover schemas that declare them as plain text.
export function getFieldKind(field) {
  if (field.choices.length > 0) return 'choice';
  if (field.type === 'date' || field.name === 'published') return 'date';
  if (field.type === 'number' || field.type === 'integer' || field.name === 'read_minutes') return 'integer';
  return 'text';
}

// Return the input rule of a field of the date or number kind; the other kinds have no extra rule.
export function getFieldRule(field) {
  return FIELD_RULES[getFieldKind(field)] ?? null;
}

// Return the field that groups the items of a collection by category: the field named "category" that offers a list of choices, or null.
export function getCategoryField(schema) {
  return (schema?.fields ?? []).find((field) => field.name === 'category' && field.choices.length > 0) ?? null;
}

// Convert the text of a whole-number field into a number for the request; every other value is sent as typed.
function toStoredValue(field, value) {
  return getFieldKind(field) === 'integer' && value !== '' ? Number(value) : value;
}

// Build one collection (a list of the public website) from its schema; a schema without a name is skipped.
export function buildCollection(raw) {
  if (!isPlainObject(raw)) return null;
  const name = toText(raw.name);
  if (!name) return null;
  return {
    name,
    label: toText(raw.label) || humanizeCode(name),
    page: toText(raw.page),
    hasImage: raw.has_image === true,
    hasSlug: raw.has_slug === true,
    fields: (Array.isArray(raw.fields) ? raw.fields : []).map(buildField).filter(Boolean),
    count: toNumber(raw.count),
  };
}

// Read the English value of one stored field: an object keeps its "en" text, a plain text or number is the value itself.
function readFieldValue(stored) {
  if (typeof stored === 'string') return stored;
  if (typeof stored === 'number' && Number.isFinite(stored)) return String(stored);
  if (isPlainObject(stored) && typeof stored.en === 'string') return stored.en;
  return '';
}

// Build one item of a collection for the schema of that collection; an item without a numeric id is skipped.
// "stored" keeps the stored objects of the translated fields, so an edit can send them back with only the English text replaced.
export function buildCollectionItem(raw, schema) {
  if (!isPlainObject(raw)) return null;
  const id = toNumber(raw.id, null);
  if (id === null) return null;
  const data = isPlainObject(raw.data) ? raw.data : {};
  const fields = schema?.fields ?? [];
  const values = Object.fromEntries(fields.map((field) => [field.name, readFieldValue(data[field.name])]));
  const stored = Object.fromEntries(fields.filter((field) => field.i18n && isPlainObject(data[field.name])).map((field) => [field.name, data[field.name]]));
  const textFields = fields.filter((field) => field.type === 'text');
  return {
    id,
    slug: toText(raw.slug),
    order: toNumber(raw.order),
    active: raw.is_active !== false,
    values,
    stored,
    imageUrl: toText(raw.image_url) || toText(raw.default_image_url),
    hasUploadedImage: toText(raw.uploaded_image_url) !== '',
    updatedAt: toText(raw.updated_at),
    updatedBy: toText(raw.updated_by_email),
    title: fields[0] ? values[fields[0].name].trim() : '',
    summary: textFields[1] ? values[textFields[1].name].trim() : '',
  };
}

// Return the full list of ids after one id moved one place up (-1) or down (1); the result is null at the ends of the list or for an unknown id.
export function moveItem(ids, id, direction) {
  const index = ids.indexOf(id);
  const target = index + direction;
  if (index === -1 || target < 0 || target >= ids.length) return null;
  const next = [...ids];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

// Build the text draft of the form: the English value of every field, the slug and the visibility switch (on for a new item).
export function createItemDraft(schema, item) {
  return {
    values: Object.fromEntries(schema.fields.map((field) => [field.name, item?.values[field.name] ?? ''])),
    slug: item?.slug ?? '',
    active: item ? item.active : true,
  };
}

// Check a draft against the schema: required fields, the maximum length, the date and number fields and the web address pattern.
// The result holds the messages by field name (the web address uses the key "slug") and the trimmed values when the draft is valid.
export function parseItemDraft(schema, draft) {
  const { errors: text } = adminWebsiteListsText.form;
  const errors = {};
  const fields = {};
  schema.fields.forEach((field) => {
    const value = (draft.values[field.name] ?? '').trim();
    fields[field.name] = value;
    if (field.required && !value) errors[field.name] = text.required;
    else if (field.maxLength > 0 && value.length > field.maxLength) errors[field.name] = text.tooLong(field.maxLength);
    else if (value && getFieldRule(field)) {
      // A date must exist on the calendar and a number must be a whole number inside its range.
      const problem = checkField(value, getFieldRule(field));
      if (problem) errors[field.name] = problem;
    }
  });
  const slug = (draft.slug ?? '').trim();
  if (schema.hasSlug && slug && !SLUG_PATTERN.test(slug)) errors.slug = text.slug;
  return { errors, values: { fields, slug: schema.hasSlug ? slug : '', active: draft.active } };
}

// Build the body of a create or an edit request from the parsed values.
// A create sends every field, the visibility and the web address when it is filled; an edit sends only what changed.
// A changed translated field is sent as its stored object with the English text replaced, so a stored Arabic text is never lost.
export function buildItemBody(schema, item, values, mode) {
  const wrap = (field, value) => (field.i18n ? { ...(item?.stored[field.name] ?? {}), en: value } : toStoredValue(field, value));
  if (mode === 'create') {
    const data = Object.fromEntries(schema.fields.map((field) => [field.name, field.i18n ? { en: values.fields[field.name] } : toStoredValue(field, values.fields[field.name])]));
    return { data, is_active: values.active, ...(values.slug ? { slug: values.slug } : {}) };
  }
  const changed = schema.fields.filter((field) => values.fields[field.name] !== item.values[field.name].trim());
  const body = {};
  if (changed.length > 0) body.data = Object.fromEntries(changed.map((field) => [field.name, wrap(field, values.fields[field.name])]));
  if (values.active !== item.active) body.is_active = values.active;
  if (values.slug && values.slug !== item.slug) body.slug = values.slug;
  return body;
}
