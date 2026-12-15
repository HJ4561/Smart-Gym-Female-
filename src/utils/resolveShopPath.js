// Import the table of shop portal pages and the resolver factory.
import { SHOP_ROUTES } from '../constants/routes';
import { createPortalPathResolver } from './createPortalPathResolver';

// Resolver for the addresses that lie inside the shop portal.
const resolveInsideShop = createPortalPathResolver({ root: SHOP_ROUTES.ROOT, routes: SHOP_ROUTES });

// Pages of the admin area that the backend names in the notifications of the shop manager, matched from the most specific address to the least specific one.
const ADMIN_SHOP_PAGES = [
  { prefix: '/admin/shop-orders', page: SHOP_ROUTES.ORDERS },
  { prefix: '/admin/shop/orders', page: SHOP_ROUTES.ORDERS },
  { prefix: '/admin/shop-products', page: SHOP_ROUTES.PRODUCTS },
  { prefix: '/admin/shop', page: SHOP_ROUTES.PRODUCTS },
];

// Turn an address sent by the backend into an address of the shop portal, or return null when it does not open a known shop page.
// Notifications that point at the shop pages of the admin area open the matching page of the shop portal instead.
export function resolveShopPath(path) {
  if (typeof path !== 'string') return null;
  const text = path.trim();
  const alias = ADMIN_SHOP_PAGES.find(({ prefix }) => text === prefix || text.startsWith(`${prefix}/`) || text.startsWith(`${prefix}?`));
  return alias ? alias.page : resolveInsideShop(text);
}
