// Import the number reader shared by the other models.
import { toNumber } from './buildDashboardModel';
import { isAr } from '../i18n/lang';

// Check that a value is a plain object, which is the only shape that can carry named fields.
function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

// Read a text that the backend sends either as a plain text or as a translated object.
// Only the English text is read; the Arabic text is never used, and anything else is an empty text.
function readEnglishText(value) {
  // A plain text is already the final text, so only the surrounding whitespace is removed.
  if (typeof value === 'string') return value.trim();
  // An object carries its English text in the "en" field.
  // In Arabic the Arabic text is shown when staff filled it in; English otherwise.
  if (isAr && isPlainObject(value) && typeof value.ar === 'string' && value.ar.trim()) return value.ar.trim();
  if (isPlainObject(value) && typeof value.en === 'string') return value.en.trim();
  // Null, undefined, numbers and arrays carry no readable text.
  return '';
}

// Read the address of the photo; a missing or empty address becomes an empty text so the card shows its placeholder.
function readImageUrl(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Convert one item of the public facilities collection into the model rendered by the facility card.
// An item without a readable id or without a name cannot be shown, so null is returned for it.
export function buildPublicFacility(raw) {
  // Anything that is not an object cannot be read.
  if (!isPlainObject(raw)) return null;
  // Identifiers arrive as numbers or as numbers written in a text.
  const id = toNumber(raw.id, Number.NaN);
  // The translatable fields live inside the data object of the item.
  const data = isPlainObject(raw.data) ? raw.data : {};
  const name = readEnglishText(data.title);
  // Both the identifier and the name are required to render a card.
  if (!Number.isFinite(id) || !name) return null;
  return {
    // Identifier of the facility, used as the key of the card.
    id,
    // Name of the facility.
    name,
    // Short description shown under the name.
    description: readEnglishText(data.description),
    // Short label shown on the left of the card footer.
    tag: readEnglishText(data.tag),
    // Place inside the studio, shown with a map pin on the right of the card footer.
    location: readEnglishText(data.location),
    // Address of the photo, or an empty text when the item has none.
    imageUrl: readImageUrl(raw.image_url),
  };
}

// Read the items out of the answer: a plain list, or an object that wraps the list in its results field.
function readItems(answer) {
  if (Array.isArray(answer)) return answer;
  if (isPlainObject(answer) && Array.isArray(answer.results)) return answer.results;
  return [];
}

// Convert the answer of the public facilities collection; items that cannot be read are dropped,
// the order of the backend is kept, and anything that is not a list gives an empty list.
export function buildPublicFacilities(answer) {
  return readItems(answer).map(buildPublicFacility).filter(Boolean);
}
