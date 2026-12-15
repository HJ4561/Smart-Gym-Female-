// Import the table of admin pages; it is the only list of addresses that may be opened from backend data.
import { ADMIN_ROUTES } from '../constants/routes';

// Addresses that the backend uses for a page that has a different name in this portal.
const PATH_ALIASES = {
  // The backend calls the product list "shop"; the portal calls it "shop-products".
  '/admin/shop': ADMIN_ROUTES.SHOP_PRODUCTS,
  // The backend calls the machine register "machines"; the portal shows it with the QR codes.
  '/admin/machines': ADMIN_ROUTES.MACHINES_QR,
};

// Every address that belongs to a real admin page.
const KNOWN_PATHS = new Set(Object.values(ADMIN_ROUTES));

// Turn an address sent by the backend into an address of this portal, or return null when it does not open a known admin page.
// The query and the hash are kept exactly as sent, because the pages that read them decide what they mean.
export function resolveAdminPath(path) {
  // Anything that is not text cannot be an address.
  if (typeof path !== 'string') return null;
  // Remove accidental spaces around the address.
  const text = path.trim();
  // Only addresses inside the admin area are accepted, which also rejects web addresses and relative paths.
  if (!text.startsWith('/admin/')) return null;
  // Split the text at the first "?" or "#": the first part is the page, the rest is the query or the hash.
  const cut = text.search(/[?#]/);
  const pagePart = cut === -1 ? text : text.slice(0, cut);
  const rest = cut === -1 ? '' : text.slice(cut);
  // A trailing slash on the page part does not change the page.
  const page = pagePart.replace(/\/+$/, '');
  // Map an alias to its page, otherwise accept the page only when it is a known admin page.
  const target = PATH_ALIASES[page] ?? (KNOWN_PATHS.has(page) ? page : null);
  // Unknown pages give no address at all.
  return target ? `${target}${rest}` : null;
}
