// Import the words used when the backend leaves a coach detail empty.
import { coachFallbackText } from '../data/home';
import { t as tr } from '../i18n/translate';

// Maximum number of credential and specialty tags shown on the card of a coach.
const MAX_TAGS = 3;

// Read a value as trimmed text, or return an empty string when it is not a string.
function toText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Read the specialties of a trainer as a list of non empty texts.
function toSpecialties(trainer) {
  // Anything other than a list means there are no specialties.
  if (!Array.isArray(trainer?.specialties)) return [];
  // Keep only the entries that contain readable text.
  return trainer.specialties.map(toText).filter(Boolean);
}

// Tell whether a trainer has a usable photo; coaches without one are not shown in the carousel.
export function hasCoachPhoto(trainer) {
  // The photo address must be a non empty string.
  return toText(trainer?.photo_url) !== '';
}

// Convert a trainer returned by the API into the object the coach carousel renders.
export function toCoachModel(trainer) {
  // Read the pieces once so they can be reused below.
  const specialties = toSpecialties(trainer);
  const credentials = toText(trainer?.credentials);
  // Use the display name of the coach, or the fallback word when it is missing.
  const name = toText(trainer?.user?.full_name) || coachFallbackText.name;
  return {
    // Name of the coach.
    name,
    // The first specialty is shown as the badge of the card.
    badge: specialties[0] ?? coachFallbackText.badge,
    // Job title of the coach.
    role: toText(trainer?.title) || coachFallbackText.role,
    // Short biography of the coach.
    bio: toText(trainer?.bio),
    // Credentials first, then the remaining specialties, limited to three tags in total.
    tags: [...(credentials ? [credentials] : []), ...specialties.slice(1)].slice(0, MAX_TAGS),
    // Address of the portrait photo.
    image: toText(trainer?.photo_url),
    // Portrait description for assistive technology.
    imageAlt: tr(`Portrait of Coach ${name}`),
  };
}
