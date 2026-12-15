// Build the resolver of one portal from the root address and the table of the pages of that portal.
// The table is the only list of addresses that may be opened from backend data.
export function createPortalPathResolver({ root, routes }) {
  // Every address that belongs to a real page of the portal.
  const knownPaths = new Set(Object.values(routes));

  // Turn an address sent by the backend into an address of the portal, or return null when it does not open a known page.
  // The query and the hash are kept exactly as sent, because the pages that read them decide what they mean; the function never throws.
  return function resolvePortalPath(path) {
    // Anything that is not text cannot be an address.
    if (typeof path !== 'string') return null;
    // Remove accidental spaces around the address.
    const text = path.trim();
    // Only addresses inside the portal are accepted, which also rejects web addresses, protocol-relative addresses and relative paths.
    if (text !== root && !text.startsWith(`${root}/`) && !text.startsWith(`${root}?`) && !text.startsWith(`${root}#`)) return null;
    // Split the text at the first "?" or "#": the first part is the page, the rest is the query or the hash.
    const cut = text.search(/[?#]/);
    const pagePart = cut === -1 ? text : text.slice(0, cut);
    const rest = cut === -1 ? '' : text.slice(cut);
    // A trailing slash on the page part does not change the page.
    const page = pagePart.replace(/\/+$/, '') || root;
    return knownPaths.has(page) ? `${page}${rest}` : null;
  };
}
