// Import the number reader and the moment formatter.
import { toNumber } from './buildDashboardModel';
import { formatMoment } from './formatMoment';

// Tell whether a value is a plain object.
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Build one review of the list from the answer of the backend; a value without an id gives null and a rating outside 1 to 5 is kept inside it.
export function buildAdminReview(raw) {
  if (!isObject(raw) || raw.id === undefined || raw.id === null) return null;
  const member = isObject(raw.member) ? raw.member : {};
  return {
    id: raw.id,
    type: raw.type === 'trainer' ? 'trainer' : 'course',
    about: toText(raw.about),
    aboutId: raw.about_id ?? null,
    memberName: toText(member.name),
    memberEmail: toText(member.email),
    rating: Math.min(5, Math.max(0, Math.round(toNumber(raw.rating, 0)))),
    comment: toText(raw.comment),
    status: toText(raw.status).toLowerCase() || 'approved',
    createdAt: formatMoment(raw.created_at),
  };
}

// Build one page of reviews: the reviews, the paging figures and the number of reviews of each kind.
export function buildAdminReviewList(raw) {
  const source = isObject(raw) ? raw : {};
  const items = (Array.isArray(source.results) ? source.results : []).map(buildAdminReview).filter(Boolean);
  const counts = isObject(source.counts) ? source.counts : {};
  return {
    items,
    count: toNumber(source.count, items.length),
    page: Math.max(1, toNumber(source.page, 1)),
    pages: Math.max(1, toNumber(source.pages, 1)),
    counts: { course: toNumber(counts.course, 0), trainer: toNumber(counts.trainer, 0) },
  };
}
