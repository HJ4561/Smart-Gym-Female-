// Import the number reader and the trainer model that the nutritionist model builds on.
import { toNumber } from './buildDashboardModel';
import { parseDecimal, parseWhole } from './parseFormNumber';
import { buildAdminTrainer } from './buildAdminTrainerModel';
import { adminNutritionText } from '../data/admin/nutrition';

// Names of the backend fields that belong to the form fields, so the messages of the backend show under the right control.
export const NUTRITIONIST_FIELD_KEYS = {
  firstName: 'first_name',
  lastName: 'last_name',
  email: 'email',
  phone: 'phone',
  title: 'title',
  credentials: 'credentials',
  hourlyRate: 'hourly_rate',
  yearsExperience: 'years_experience',
  specialties: 'specialties',
  bio: 'bio',
  photo: 'image',
};

// Pattern of an address that is accepted before the request is sent; the backend makes the final decision.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Nine digits that start with 5: a Saudi mobile number without the country code.
const SAUDI_MOBILE_DIGITS = /^5\d{8}$/;

// Split a comma separated text into trimmed, non-empty values without duplicates.
const splitSpecialties = (text) => [...new Set(String(text ?? '').split(',').map((item) => item.trim()).filter(Boolean))];

// Build the plain nutritionist of the screen from one backend nutritionist; it has the fields of a trainer plus the number of active plans and never throws.
export function buildAdminNutritionist(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  return { ...buildAdminTrainer(raw), activePlans: toNumber(source.active_plans, null) };
}

// Read the digits of a stored phone number that follow the fixed country code; an empty number gives an empty text and a number with another country code gives null.
export function readNationalPhone(phone, prefix) {
  const text = typeof phone === 'string' ? phone.trim() : '';
  if (text === '') return '';
  if (!text.startsWith(prefix)) return null;
  return text.slice(prefix.length).replace(/\D/g, '');
}

// Join the typed digits to the country code to get the phone number that is stored; no digits give no number.
export function joinPhone(prefix, digits) {
  return digits ? `${prefix}${digits}` : '';
}

// Build the figures of the tiles from the unfiltered list: the nutritionists taking clients and the mean hourly rate of those that have a rate (null when none has).
export function buildNutritionistSummary(list) {
  const rates = list.map((item) => toNumber(item.hourlyRate, null)).filter((rate) => rate !== null);
  return {
    onDuty: list.filter((item) => item.accepting).length,
    averageFee: rates.length ? rates.reduce((sum, rate) => sum + rate, 0) / rates.length : null,
  };
}

// Turn a nutritionist into the text draft that fills the form fields; without a nutritionist the draft is empty.
export function buildNutritionistDraft(item) {
  if (!item) {
    return { firstName: '', lastName: '', email: '', phone: '', title: '', credentials: '', hourlyRate: '', yearsExperience: '', specialties: '', bio: '', verified: false, accepting: true };
  }
  return {
    firstName: item.firstName,
    lastName: item.lastName,
    email: item.email,
    phone: item.phone,
    title: item.title,
    credentials: item.credentials,
    hourlyRate: item.hourlyRate === null ? '' : String(item.hourlyRate),
    yearsExperience: item.yearsExperience === null ? '' : String(item.yearsExperience),
    specialties: item.specialties.join(', '),
    bio: item.bio,
    verified: item.verified,
    accepting: item.accepting,
  };
}

// Check the draft of the nutritionist form; the result is { error: { field: text } } or { values } with numbers as numbers.
// The email is only checked while a nutritionist is added, because it is read only while one is edited.
export function parseNutritionistDraft(draft, { isEdit = false } = {}) {
  const { limits, errors: texts, phonePrefix } = adminNutritionText.nutritionists.form;
  const errors = {};
  const firstName = draft.firstName.trim();
  const lastName = draft.lastName.trim();
  const email = draft.email.trim();
  const phone = draft.phone.trim();
  const title = draft.title.trim();
  const credentials = draft.credentials.trim();
  const bio = draft.bio.trim();

  if (!firstName) errors.firstName = texts.firstNameRequired;
  else if (firstName.length > limits.name) errors.firstName = texts.firstNameLong;
  if (!lastName) errors.lastName = texts.lastNameRequired;
  else if (lastName.length > limits.name) errors.lastName = texts.lastNameLong;

  if (!isEdit) {
    if (!email) errors.email = texts.emailRequired;
    else if (!EMAIL_PATTERN.test(email)) errors.email = texts.emailInvalid;
  }

  // A number with the fixed country code must hold a complete Saudi mobile number; a number with another country code is only checked for its length.
  if (phone.length > limits.phone) errors.phone = texts.phoneLong;
  else if (phone.startsWith(phonePrefix) && !SAUDI_MOBILE_DIGITS.test(phone.slice(phonePrefix.length).replace(/\D/g, ''))) errors.phone = texts.phoneInvalid;
  if (title.length > limits.title) errors.title = texts.titleLong;
  if (credentials.length > limits.credentials) errors.credentials = texts.credentialsLong;

  // The hourly rate is optional; when it is filled it must be a number with at most two decimals within the limits.
  let hourlyRate = null;
  if (draft.hourlyRate.trim() !== '') {
    hourlyRate = parseDecimal(draft.hourlyRate);
    if (hourlyRate === null || hourlyRate > limits.maxRate) errors.hourlyRate = texts.rateInvalid;
  }

  // The years of experience are optional; when they are filled they must be a whole number within the limits.
  let yearsExperience = null;
  if (draft.yearsExperience.trim() !== '') {
    yearsExperience = parseWhole(draft.yearsExperience);
    if (yearsExperience === null || yearsExperience > limits.maxYears) errors.yearsExperience = texts.yearsInvalid;
  }

  const specialties = splitSpecialties(draft.specialties);
  if (specialties.length > limits.specialties) errors.specialties = texts.specialtiesMany;
  else if (specialties.some((item) => item.length > limits.specialtyLength)) errors.specialties = texts.specialtiesLong;

  if (bio.length > limits.bio) errors.bio = texts.bioLong;

  if (Object.keys(errors).length) return { error: errors };
  return { values: { firstName, lastName, email, phone, title, credentials, hourlyRate, yearsExperience, specialties, bio, verified: Boolean(draft.verified), accepting: Boolean(draft.accepting) } };
}

// Build the backend body of a nutritionist from validated values.
// Without an original nutritionist the body of a new one is built (phone, bio, credentials and years are sent when filled);
// with one, only the fields that changed are included, and an emptied number is not sent because the backend cannot clear it.
export function buildNutritionistBody(values, original) {
  if (!original) {
    const body = { email: values.email, first_name: values.firstName, last_name: values.lastName, title: values.title, specialties: values.specialties, is_verified: values.verified, is_accepting_clients: values.accepting };
    if (values.hourlyRate !== null) body.hourly_rate = values.hourlyRate;
    if (values.phone) body.phone = values.phone;
    if (values.bio) body.bio = values.bio;
    if (values.credentials) body.credentials = values.credentials;
    if (values.yearsExperience !== null) body.years_experience = values.yearsExperience;
    return body;
  }
  const changes = {};
  if (values.firstName !== original.firstName) changes.first_name = values.firstName;
  if (values.lastName !== original.lastName) changes.last_name = values.lastName;
  if (values.phone !== original.phone) changes.phone = values.phone;
  if (values.title !== original.title) changes.title = values.title;
  if (values.credentials !== original.credentials) changes.credentials = values.credentials;
  if (values.bio !== original.bio) changes.bio = values.bio;
  if (values.hourlyRate !== null && values.hourlyRate !== original.hourlyRate) changes.hourly_rate = values.hourlyRate;
  if (values.yearsExperience !== null && values.yearsExperience !== original.yearsExperience) changes.years_experience = values.yearsExperience;
  if (values.specialties.join('\n') !== original.specialties.join('\n')) changes.specialties = values.specialties;
  if (values.verified !== original.verified) changes.is_verified = values.verified;
  if (values.accepting !== original.accepting) changes.is_accepting_clients = values.accepting;
  return changes;
}
