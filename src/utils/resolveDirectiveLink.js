// Import the resolver that maps backend paths to pages of the member portal.
import { resolveNotificationPath } from './resolveNotificationPath';

// Turn the link of a suggestion card into a page of the member portal and keep its query string, for example "?course=3".
// A link that points outside the member portal, or to a page the portal does not have, gives null.
export function resolveDirectiveLink(link) {
  if (typeof link !== 'string') return null;
  // The hash is not used by the portal, so it is dropped; the query is kept.
  const [pathAndQuery] = link.trim().split('#');
  const [path, ...queryParts] = pathAndQuery.split('?');
  const page = resolveNotificationPath(path);
  if (!page) return null;
  const query = queryParts.join('?');
  return query ? `${page}?${query}` : page;
}
