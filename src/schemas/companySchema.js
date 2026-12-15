// Import zod for declarative form validation.
import { z } from 'zod';
// Import the sentences shown for every broken rule.
import { paymentsText } from '../data/member/payments';

// Read the sentences of the form once, so every rule below uses the same wording.
const { messages } = paymentsText.companies;

// Shortest and longest length of the name of a company, counted after trimming.
export const COMPANY_NAME_MIN = 2;
export const COMPANY_NAME_MAX = 120;

// Names of the form fields mapped to the names the backend uses.
const BACKEND_NAMES = {
  name: 'name',
  vatNumber: 'vat_number',
  crn: 'crn',
  street: 'street',
  buildingNumber: 'building_number',
  additionalNumber: 'additional_number',
  district: 'district',
  city: 'city',
  postalCode: 'postal_code',
};

// Fields that may stay empty.
const OPTIONAL_FIELDS = ['crn', 'additionalNumber'];

// Build the rule of a text that must be filled in.
const requiredText = (message) => z.string().trim().min(1, message);

// Build the rule of a value that must be made of an exact number of digits.
const exactDigits = (length, message) => z.string().trim().regex(new RegExp(`^\\d{${length}}$`), message);

// Build the rule of a value that may be empty and otherwise must be made of an exact number of digits.
const optionalDigits = (length, message) => z.string().trim().refine((value) => value === '' || new RegExp(`^\\d{${length}}$`).test(value), message);

// Validation rules of the company form; the backend repeats them and its sentences are authoritative.
export const companySchema = z.object({
  // The legal name is kept exactly as typed, so an Arabic name stays Arabic.
  name: z
    .string()
    .trim()
    .superRefine((value, context) => {
      if (value === '') context.addIssue({ code: 'custom', message: messages.nameRequired });
      else if (value.length < COMPANY_NAME_MIN || value.length > COMPANY_NAME_MAX) context.addIssue({ code: 'custom', message: messages.nameLength });
    }),
  // The VAT number has fifteen digits and starts and ends with 3.
  vatNumber: z.string().trim().regex(/^3\d{13}3$/, messages.vatNumber),
  // The commercial registration is optional; when it is given it has ten digits.
  crn: optionalDigits(10, messages.crn),
  street: requiredText(messages.streetRequired),
  buildingNumber: exactDigits(4, messages.buildingNumber),
  // The additional number is optional; when it is given it has four digits.
  additionalNumber: optionalDigits(4, messages.additionalNumber),
  district: requiredText(messages.districtRequired),
  city: requiredText(messages.cityRequired),
  postalCode: exactDigits(5, messages.postalCode),
});

// Empty values of a new company form.
export const EMPTY_COMPANY_VALUES = Object.fromEntries(Object.keys(BACKEND_NAMES).map((name) => [name, '']));

// Convert a company of the model into the values of the form.
export function toCompanyFormValues(company) {
  if (typeof company !== 'object' || company === null) return { ...EMPTY_COMPANY_VALUES };
  return Object.fromEntries(Object.keys(BACKEND_NAMES).map((name) => [name, typeof company[name] === 'string' ? company[name] : '']));
}

// Convert the values of the form into the body that creates a company; an optional field that is empty is left out.
export function toCompanyPayload(values) {
  const source = typeof values === 'object' && values !== null ? values : {};
  const payload = {};
  Object.entries(BACKEND_NAMES).forEach(([name, backendName]) => {
    const text = typeof source[name] === 'string' ? source[name].trim() : '';
    if (text === '' && OPTIONAL_FIELDS.includes(name)) return;
    payload[backendName] = text;
  });
  return payload;
}

// Convert the values of the form into the body that changes a company: only the fields that differ from the saved company are sent.
// An optional field that was emptied is sent as an empty text, so the backend can clear it.
export function toCompanyChanges(values, company) {
  const source = typeof values === 'object' && values !== null ? values : {};
  const saved = toCompanyFormValues(company);
  const changes = {};
  Object.entries(BACKEND_NAMES).forEach(([name, backendName]) => {
    const text = typeof source[name] === 'string' ? source[name].trim() : '';
    if (text !== saved[name]) changes[backendName] = text;
  });
  return changes;
}

// Convert the field messages of the backend into messages keyed by the names of the form fields.
// A message may be a list of texts (the first one is used) or one text; fields that the form does not have are ignored.
export function toCompanyFieldErrors(fieldErrors) {
  if (typeof fieldErrors !== 'object' || fieldErrors === null) return {};
  const result = {};
  Object.entries(BACKEND_NAMES).forEach(([name, backendName]) => {
    const raw = fieldErrors[backendName];
    const message = Array.isArray(raw) ? raw.find((item) => typeof item === 'string' && item.trim() !== '') : raw;
    if (typeof message === 'string' && message.trim() !== '') result[name] = message.trim();
  });
  return result;
}
