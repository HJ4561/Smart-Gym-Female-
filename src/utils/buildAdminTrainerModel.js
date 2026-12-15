// Import the number readers and the helpers that the model shares with the other screens.
import { toNumber } from './buildDashboardModel';
import { parseDecimal, parseWhole } from './parseFormNumber';
import { getInitials } from './getInitials';
import { adminTrainersText } from '../data/admin/trainers';

// Names of the backend fields that belong to the form fields, so the messages of the backend show under the right control.
export const TRAINER_FIELD_KEYS = {
  firstName: 'first_name',
  lastName: 'last_name',
  email: 'email',
  phone: 'phone',
  title: 'title',
  hourlyRate: 'hourly_rate',
  yearsExperience: 'years_experience',
  specialties: 'specialties',
  bio: 'bio',
  photo: 'image',
};

// Pattern of an address that is accepted before the request is sent; the backend makes the final decision.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Read a list of specialties: a list keeps its texts and a comma separated text is split; anything else is empty.
function readSpecialties(value) {
  const items = Array.isArray(value) ? value : typeof value === 'string' ? value.split(',') : [];
  return items.map((item) => (typeof item === 'string' ? item.trim() : '')).filter(Boolean);
}

// Split a comma separated text into trimmed, non-empty values without duplicates.
function splitSpecialties(text) {
  return [...new Set(String(text ?? '').split(',').map((item) => item.trim()).filter(Boolean))];
}

// Build the plain trainer of the screen from one backend trainer; it never throws for missing or wrongly typed fields.
export function buildAdminTrainer(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const firstName = toText(source.first_name);
  const lastName = toText(source.last_name);
  const fullName = toText(source.user_name) || `${firstName} ${lastName}`.trim();
  return {
    id: source.id ?? null,
    userId: source.user_id ?? null,
    fullName,
    firstName,
    lastName,
    email: toText(source.user_email),
    phone: toText(source.phone),
    initials: toText(source.initials) || getInitials(fullName),
    title: toText(source.title),
    credentials: toText(source.credentials),
    bio: toText(source.bio),
    specialties: readSpecialties(source.specialties),
    yearsExperience: toNumber(source.years_experience, null),
    hourlyRate: toNumber(source.hourly_rate, null),
    photoUrl: toText(source.photo_url),
    // Flags are true only when the backend says so, except for the active flag, which is false only when the backend says so.
    verified: source.is_verified === true,
    active: source.is_active !== false,
    accepting: source.is_accepting_clients === true,
    rating: toNumber(source.rating, null),
    reviewCount: toNumber(source.total_reviews, null),
    courseCount: toNumber(source.courses, null),
    upcomingSessions: toNumber(source.upcoming_sessions, null),
    // Coach portal: whether the trainer can sign in, the last sign-in as a date-time text and whether one-to-one sessions are offered; each is true or filled only when the backend says so.
    canSignIn: source.can_sign_in === true,
    lastLogin: toText(source.last_login),
    offersOneOnOne: source.offers_1on1 === true,
  };
}

// Build the figures of the statistic tiles from the answer of the statistics endpoint.
export function buildTrainerStats(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  return {
    total: toNumber(source.total),
    verified: toNumber(source.verified),
    accepting: toNumber(source.accepting),
    hidden: toNumber(source.hidden),
    rating: toNumber(source.avg_rating),
  };
}

// Turn a trainer into the text draft that fills the form fields; without a trainer the draft is empty.
export function buildTrainerDraft(trainer) {
  if (!trainer) {
    return { firstName: '', lastName: '', email: '', phone: '', title: '', hourlyRate: '', yearsExperience: '', specialties: '', bio: '', verified: false, accepting: true };
  }
  return {
    firstName: trainer.firstName,
    lastName: trainer.lastName,
    email: trainer.email,
    phone: trainer.phone,
    title: trainer.title,
    hourlyRate: trainer.hourlyRate === null ? '' : String(trainer.hourlyRate),
    yearsExperience: trainer.yearsExperience === null ? '' : String(trainer.yearsExperience),
    specialties: trainer.specialties.join(', '),
    bio: trainer.bio,
    verified: trainer.verified,
    accepting: trainer.accepting,
  };
}

// Check the draft of the trainer form; the result is { error: { field: text } } or { values } with numbers as numbers.
// The email is only checked while a trainer is added, because it is read only while one is edited.
export function parseTrainerDraft(draft, { isEdit = false } = {}) {
  const { limits, errors: texts } = adminTrainersText.form;
  const errors = {};
  const firstName = draft.firstName.trim();
  const lastName = draft.lastName.trim();
  const email = draft.email.trim();
  const phone = draft.phone.trim();
  const title = draft.title.trim();
  const bio = draft.bio.trim();

  // The names are required and have a maximum length.
  if (!firstName) errors.firstName = texts.firstNameRequired;
  else if (firstName.length > limits.name) errors.firstName = texts.firstNameLong;
  if (!lastName) errors.lastName = texts.lastNameRequired;
  else if (lastName.length > limits.name) errors.lastName = texts.lastNameLong;

  // The email is required and must look like an address when a trainer is added.
  if (!isEdit) {
    if (!email) errors.email = texts.emailRequired;
    else if (!EMAIL_PATTERN.test(email)) errors.email = texts.emailInvalid;
  }

  if (phone.length > limits.phone) errors.phone = texts.phoneLong;
  if (title.length > limits.title) errors.title = texts.titleLong;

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

  // The specialties are a comma separated text with a limited number of short values.
  const specialties = splitSpecialties(draft.specialties);
  if (specialties.length > limits.specialties) errors.specialties = texts.specialtiesMany;
  else if (specialties.some((item) => item.length > limits.specialtyLength)) errors.specialties = texts.specialtiesLong;

  if (bio.length > limits.bio) errors.bio = texts.bioLong;

  if (Object.keys(errors).length) return { error: errors };
  return { values: { firstName, lastName, email, phone, title, hourlyRate, yearsExperience, specialties, bio, verified: Boolean(draft.verified), accepting: Boolean(draft.accepting) } };
}

// Build the backend body of a trainer from validated values.
// Without an original trainer the body of a new trainer is built (empty optional values are left out);
// with one, only the fields that changed are included, and an emptied number is not sent because the backend cannot clear it.
export function buildTrainerBody(values, original) {
  if (!original) {
    const body = { email: values.email, first_name: values.firstName, last_name: values.lastName, specialties: values.specialties, is_verified: values.verified };
    if (values.phone) body.phone = values.phone;
    if (values.title) body.title = values.title;
    if (values.bio) body.bio = values.bio;
    if (values.hourlyRate !== null) body.hourly_rate = values.hourlyRate;
    if (values.yearsExperience !== null) body.years_experience = values.yearsExperience;
    return body;
  }
  const changes = {};
  if (values.firstName !== original.firstName) changes.first_name = values.firstName;
  if (values.lastName !== original.lastName) changes.last_name = values.lastName;
  if (values.phone !== original.phone) changes.phone = values.phone;
  if (values.title !== original.title) changes.title = values.title;
  if (values.bio !== original.bio) changes.bio = values.bio;
  if (values.hourlyRate !== null && values.hourlyRate !== original.hourlyRate) changes.hourly_rate = values.hourlyRate;
  if (values.yearsExperience !== null && values.yearsExperience !== original.yearsExperience) changes.years_experience = values.yearsExperience;
  if (values.specialties.join('\n') !== original.specialties.join('\n')) changes.specialties = values.specialties;
  if (values.verified !== original.verified) changes.is_verified = values.verified;
  if (values.accepting !== original.accepting) changes.is_accepting_clients = values.accepting;
  return changes;
}
