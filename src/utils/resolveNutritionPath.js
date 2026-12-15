// Import the table of nutrition portal pages, the client address builder and the resolver factory.
import { NUTRITION_ROUTES, buildNutritionClientPath } from '../constants/routes';
import { createPortalPathResolver } from './createPortalPathResolver';

// Resolver for the fixed pages of the nutrition portal; the page of one client has an id in its address and is handled below.
const { CLIENT, ...FIXED_PAGES } = NUTRITION_ROUTES;
const resolveFixedPage = createPortalPathResolver({ root: NUTRITION_ROUTES.ROOT, routes: FIXED_PAGES });

// Address of the page of one client: the clients address followed by the numeric id of the member and nothing else but an optional query or hash.
const CLIENT_PAGE = new RegExp(`^${NUTRITION_ROUTES.CLIENTS}/(\\d+)/?([?#].*)?$`);

// Turn an address sent by the backend into an address of the nutrition portal, or return null when it does not open a known page.
// The page of one client is accepted for any numeric member id; the query and the hash are kept as sent.
export function resolveNutritionPath(path) {
  if (typeof path !== 'string') return null;
  const text = path.trim();
  const client = CLIENT_PAGE.exec(text);
  if (client) return `${buildNutritionClientPath(client[1])}${client[2] ?? ''}`;
  return resolveFixedPage(text);
}
