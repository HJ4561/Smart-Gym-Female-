// Import the table of coach pages; it is the only list of addresses that may be opened from backend data.
import { COACH_ROUTES } from '../constants/routes';

// Every address that belongs to a real coach page: the fixed routes without the root, which only forwards, and without the pattern that contains a parameter.
const KNOWN_PATHS = new Set(
  Object.values(COACH_ROUTES).filter((route) => route !== COACH_ROUTES.ROOT && !route.includes(':')),
);

// Address of one course page: the course list followed by a whole number.
const COURSE_PAGE_PATTERN = /^\/coach\/courses\/\d+$/;

// Turn an address sent by the backend into an address of the coach area, or return null when it does not open a known coach page.
// The query and the hash are kept exactly as sent, because the pages that read them decide what they mean; the function never throws.
export function resolveCoachPath(path) {
  // Anything that is not text cannot be an address.
  if (typeof path !== 'string') return null;
  // Remove accidental spaces around the address.
  const text = path.trim();
  // Only addresses inside the coach area are accepted, which also rejects web addresses, protocol-relative addresses and relative paths.
  if (!text.startsWith('/coach/')) return null;
  // Split the text at the first "?" or "#": the first part is the page, the rest is the query or the hash.
  const cut = text.search(/[?#]/);
  const pagePart = cut === -1 ? text : text.slice(0, cut);
  const rest = cut === -1 ? '' : text.slice(cut);
  // A trailing slash on the page part does not change the page.
  const page = pagePart.replace(/\/+$/, '');
  // Accept the page only when it is a known coach page or the page of one course.
  return KNOWN_PATHS.has(page) || COURSE_PAGE_PATTERN.test(page) ? `${page}${rest}` : null;
}
