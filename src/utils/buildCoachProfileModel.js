// Import the number readers shared by the models.
import { toNumber } from './buildDashboardModel';
import { parseWhole } from './parseFormNumber';
// Import the texts and limits of the profile page.
import { coachProfileText } from '../data/coach/profile';

// Read the limits and the messages of the checks.
const { limits, errors, photo } = coachProfileText;

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Read the address of a photo; only a secure web address is accepted, anything else gives an empty text.
function readPhotoUrl(value) {
  const text = toText(value);
  return text.startsWith('https://') ? text : '';
}

// Read a list of texts: entries that are not texts or are empty are dropped.
function readTextList(value) {
  return Array.isArray(value) ? value.map(toText).filter(Boolean) : [];
}

// Build the eleven figures of the coach statistics from the "stats" object of the profile; a missing figure counts as 0.
export function buildCoachStats(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    upcomingSessions: toNumber(source.upcoming_sessions),
    sessionsThisMonth: toNumber(source.sessions_this_month),
    activeStudents: toNumber(source.active_students),
    coursesPublished: toNumber(source.courses_published),
    coursesInReview: toNumber(source.courses_in_review),
    coursesDraft: toNumber(source.courses_draft),
    classes: toNumber(source.classes),
    videos: toNumber(source.videos),
    rating: toNumber(source.rating),
    reviews: toNumber(source.reviews),
    earnings30d: toNumber(source.earnings_30d),
  };
}

// Build the plain coach profile of the screens from the backend profile; it never throws for missing or wrongly typed fields.
// Fields that end in "_ar" and the avatar are not read.
export function buildCoachProfile(raw) {
  const source = isObject(raw) ? raw : {};
  const stats = buildCoachStats(source.stats);
  const firstName = toText(source.first_name);
  const lastName = toText(source.last_name);
  return {
    id: source.id ?? null,
    firstName,
    lastName,
    fullName: [firstName, lastName].filter(Boolean).join(' ') || toText(source.user_name),
    email: toText(source.user_email),
    phone: toText(source.phone),
    title: toText(source.title),
    credentials: toText(source.credentials),
    bio: toText(source.bio),
    photoUrl: readPhotoUrl(source.photo_url),
    specialties: readTextList(source.specialties),
    yearsExperience: toNumber(source.years_experience),
    rating: toNumber(source.rating, stats.rating),
    reviews: toNumber(source.total_reviews, stats.reviews),
    verified: source.is_verified === true,
    accepting: source.is_accepting_clients === true,
    offersOneOnOne: source.offers_1on1 === true,
    hourlyRate: toNumber(source.hourly_rate, null),
    stats,
    // Message of the backend after a save, and the fields whose new value waits for the approval of an admin.
    detail: toText(source.detail),
    pendingFields: isObject(source.pending_change) ? Object.keys(source.pending_change).filter((key) => !key.endsWith('_ar')) : [],
  };
}

// Turn a coach profile into the draft of the profile form; every value is kept as text until it is saved.
export function buildCoachProfileDraft(profile) {
  return {
    firstName: profile?.firstName ?? '',
    lastName: profile?.lastName ?? '',
    phone: profile?.phone ?? '',
    yearsExperience: String(profile?.yearsExperience ?? 0),
    title: profile?.title ?? '',
    credentials: profile?.credentials ?? '',
    specialties: (profile?.specialties ?? []).join(', '),
    bio: profile?.bio ?? '',
  };
}

// Split the comma separated specialties into a clean list: trimmed, without empty entries and without duplicates (the first spelling stays).
export function splitSpecialties(text) {
  const seen = new Set();
  return String(text ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter((item) => {
      if (item === '') return false;
      const key = item.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

// Tell whether two lists of texts hold the same entries in the same order.
const sameList = (first, second) => first.length === second.length && first.every((item, index) => item === second[index]);

// Check the draft of the profile form against the stored profile.
// The result holds the messages of the broken rules by field name and the changes to send, which are only the fields whose value differs.
// The changes use the names of the backend fields.
export function parseCoachProfileDraft(draft, profile) {
  const source = isObject(draft) ? draft : {};
  const current = isObject(profile) ? profile : {};
  const fieldErrors = {};
  const changes = {};

  // Plain text fields: a field is sent when its trimmed value differs from the stored one.
  const textFields = [
    ['firstName', 'first_name'],
    ['lastName', 'last_name'],
    ['phone', 'phone'],
    ['credentials', 'credentials'],
    ['bio', 'bio'],
  ];
  textFields.forEach(([draftKey, backendKey]) => {
    const value = toText(source[draftKey]);
    if (value !== (current[draftKey] ?? '')) changes[backendKey] = value;
  });

  // The title is required.
  const title = toText(source.title);
  if (title === '') fieldErrors.title = errors.titleRequired;
  else if (title !== (current.title ?? '')) changes.title = title;

  // The years of experience are a whole number from 0 to the limit.
  const years = parseWhole(source.yearsExperience);
  if (years === null || years > limits.maxYears) fieldErrors.yearsExperience = errors.yearsInvalid;
  else if (years !== (current.yearsExperience ?? 0)) changes.years_experience = years;

  // The specialties are limited in number and in length.
  const specialties = splitSpecialties(source.specialties);
  if (specialties.length > limits.maxSpecialties) fieldErrors.specialties = errors.specialtiesMany;
  else if (specialties.some((item) => item.length > limits.maxSpecialtyLength)) fieldErrors.specialties = errors.specialtyLong;
  else if (!sameList(specialties, current.specialties ?? [])) changes.specialties = specialties;

  return { errors: fieldErrors, changes };
}

// Check a chosen profile photo and return the message of the first broken rule, or an empty text when the file is allowed.
export function validateCoachPhoto(file) {
  // Nothing chosen means nothing to check.
  if (!file) return '';
  if (!photo.allowedTypes.includes(file.type)) return errors.photoType;
  if (file.size > photo.maxBytes) return errors.photoSize;
  return '';
}
