// Import the shared number reader, the money formatter and the route of the join page.
import { toNumber } from './buildDashboardModel';
import { formatMoney } from './formatMoney';
import { ROUTES } from '../constants/routes';

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Build the referral card model from the answer of the backend and the address of this website.
// The link is always built here from the origin, because the link of the backend may point to another website that shares the backend.
// An answer without a code gives null, so the card stays hidden. The function never throws.
export function buildReferral(raw, origin) {
  const source = typeof raw === 'object' && raw !== null && !Array.isArray(raw) ? raw : {};
  const code = toText(source.code);
  if (!code) return null;
  const base = toText(origin).replace(/\/+$/, '');
  return {
    code,
    link: `${base}${ROUTES.JOIN}?ref=${encodeURIComponent(code)}`,
    reward: formatMoney(Math.max(0, toNumber(source.reward))),
    joined: Math.max(0, Math.floor(toNumber(source.joined))),
    earned: formatMoney(Math.max(0, toNumber(source.earned))),
  };
}
