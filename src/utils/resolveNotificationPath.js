// Import the member routes that a notification may open.
import { MEMBER_ROUTES } from '../constants/routes';

// Member pages that can be opened as they are: every fixed member route, without the patterns that contain a parameter.
const MEMBER_PAGES = new Set(Object.values(MEMBER_ROUTES).filter((route) => route.startsWith(MEMBER_ROUTES.ROOT) && !route.includes(':')));

// Member routes whose sub pages (for example one coach) are valid as well.
const PREFIXED_ROUTES = [MEMBER_ROUTES.TRAINERS, MEMBER_ROUTES.NUTRITIONISTS];

// Member page of the first segment of a path below /dashboard/, keyed by that segment.
const DASHBOARD_SEGMENTS = {
  nutritionists: MEMBER_ROUTES.NUTRITIONISTS,
  courses: MEMBER_ROUTES.COURSES,
  player: MEMBER_ROUTES.PLAYER,
  trainers: MEMBER_ROUTES.TRAINERS,
  shop: MEMBER_ROUTES.SHOP,
  attendance: MEMBER_ROUTES.ATTENDANCE,
  profile: MEMBER_ROUTES.PROFILE,
  payments: MEMBER_ROUTES.PAYMENTS,
  notifications: MEMBER_ROUTES.NOTIFICATIONS,
  'machine-guide': MEMBER_ROUTES.MACHINE_GUIDE,
  classes: MEMBER_ROUTES.CLASSES,
};

// Turn the action path of a notification into a page of the member portal, or null when the portal has no such page.
// Only paths on this site are accepted; a full web address or a protocol-relative address never opens.
export function resolveNotificationPath(path) {
  if (typeof path !== 'string') return null;
  const text = path.trim();
  // The path must start with exactly one slash and must not hide another host behind a backslash.
  if (!text.startsWith('/') || text.startsWith('//') || text.startsWith('/\\')) return null;
  // Drop the query and the hash, then the closing slash, so "/member/shop/?x=1#a" and "/member/shop" are the same page.
  const clean = text.split(/[?#]/)[0].replace(/\/+$/, '') || '/';

  // A fixed member page, or a sub page of the coaches or the specialists, is kept.
  if (MEMBER_PAGES.has(clean)) return clean;
  if (PREFIXED_ROUTES.some((route) => clean.startsWith(`${route}/`))) return clean;

  // A path below /dashboard/ is mapped by its first segment; the bare dashboard path opens the dashboard.
  if (clean === '/dashboard') return MEMBER_ROUTES.DASHBOARD;
  if (clean.startsWith('/dashboard/')) {
    const segment = clean.slice('/dashboard/'.length).split('/')[0].toLowerCase();
    return Object.hasOwn(DASHBOARD_SEGMENTS, segment) ? DASHBOARD_SEGMENTS[segment] : null;
  }
  return null;
}
