// Statuses of a review that the member can see on the review of their own.
const KNOWN_STATUSES = ['pending', 'approved', 'rejected'];

// Read a text value; anything else becomes an empty text.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Read the own review of the member; nothing is returned when the answer has none.
function buildMyReview(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const rating = Number(raw.rating);
  if (!Number.isFinite(rating) || rating < 1) return null;
  const status = toText(raw.status).toLowerCase();
  return {
    rating,
    comment: toText(raw.comment),
    status: KNOWN_STATUSES.includes(status) ? status : 'pending',
  };
}

// Convert the course answer into { myReview, canReview, hint }; a missing flag allows the review so the backend gives the final answer.
export function buildCourseReviewState(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  return {
    myReview: buildMyReview(source.my_review),
    canReview: source.can_review !== false,
    hint: toText(source.review_hint),
  };
}
