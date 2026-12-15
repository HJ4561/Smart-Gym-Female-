// Import the number reader shared with the other models.
import { toNumber } from './buildDashboardModel';

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Build one review; the rating is a whole number between 0 and 5.
function buildReview(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    id: source.id ?? null,
    rating: Math.min(5, Math.max(0, Math.round(toNumber(source.rating)))),
    comment: toText(source.comment),
    member: toText(source.member),
    createdAt: toText(source.created_at),
  };
}

// Build the answer of the reviews endpoint into { rating, total, reviews }; it never throws for missing or wrongly typed parts.
export function buildCoachReviews(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    rating: toNumber(source.rating),
    total: toNumber(source.total),
    reviews: (Array.isArray(source.reviews) ? source.reviews : []).filter(isObject).map(buildReview),
  };
}
