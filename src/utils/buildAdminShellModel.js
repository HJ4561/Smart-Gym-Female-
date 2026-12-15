// Import helpers and texts.
import { toNumber } from './buildDashboardModel';
import { normalisePriority } from './buildAdminInsightsModel';
import { resolveAdminPath } from './resolveAdminPath';
import { adminLayoutText } from '../data/admin/layout';

// Order of the groups in the search list and the key of each group in the backend answer.
const SEARCH_GROUP_IDS = ['members', 'registrations', 'orders', 'machines'];
// Largest number of rows shown for one group.
const SEARCH_GROUP_LIMIT = 5;

// Keys of the activity counts, one for each section of the sidebar that can show a badge.
export const ADMIN_ACTIVITY_KEYS = ['registrations', 'members', 'shop-orders', 'trainers', 'trainer-hours', 'classes', 'nutrition', 'finance', 'facilities', 'site-inbox'];

// Read a plain object, or an empty object for anything else.
const asObject = (raw) => (raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : {});

// Read a text field; anything that is not text becomes an empty text.
const asText = (value) => (typeof value === 'string' ? value : '');

// Build the alerts of the bell: the total for the badge and the list of items; it never throws.
export function buildAlerts(raw) {
  const source = asObject(raw);
  const list = Array.isArray(source.items) ? source.items : [];
  // Keep only items that have a title, and read every field defensively.
  const items = list
    .map((entry) => asObject(entry))
    .filter((entry) => asText(entry.title).trim() !== '')
    .map((entry) => ({
      key: asText(entry.key),
      icon: asText(entry.icon),
      count: toNumber(entry.count),
      title: asText(entry.title),
      message: asText(entry.message),
      path: asText(entry.path),
      priority: normalisePriority(entry.priority),
    }));
  // When the backend sends no total, the badge shows the sum of the item counts.
  const fallbackTotal = items.reduce((sum, item) => sum + item.count, 0);
  return { total: Math.max(0, toNumber(source.total, fallbackTotal)), items };
}

// Read the number of people inside the gym from the heatmap answer, or null when it is not available.
export function buildGymNow(raw) {
  const value = toNumber(asObject(raw).active_now, Number.NaN);
  return Number.isFinite(value) ? value : null;
}

// Describe the health of the backend: online only when the answer is a plain object whose status is "healthy".
export function buildHealth(raw, responseMs) {
  const status = asObject(raw).status;
  const online = typeof status === 'string' && status.trim().toLowerCase() === 'healthy';
  // The response time only means something while the backend is online.
  return { status: online ? 'online' : 'offline', responseMs: online ? Math.round(toNumber(responseMs)) : null };
}

// Build the groups of the global search in a fixed order; empty groups, rows without a title and rows without a usable page are left out.
export function buildSearchGroups(raw) {
  const source = asObject(raw);
  return SEARCH_GROUP_IDS.map((groupId) => {
    const list = Array.isArray(source[groupId]) ? source[groupId] : [];
    const items = list
      .map((entry, index) => {
        const row = asObject(entry);
        return { id: `${groupId}-${asText(String(row.id ?? index))}`, title: asText(row.title).trim(), subtitle: asText(row.subtitle), path: resolveAdminPath(row.path) };
      })
      // A row needs a visible title and a page that can be opened.
      .filter((row) => row.title !== '' && row.path !== null)
      .slice(0, SEARCH_GROUP_LIMIT);
    return { id: groupId, label: adminLayoutText.searchGroups[groupId], items };
  }).filter((group) => group.items.length > 0);
}

// Build the activity counts of the sidebar: every known key maps to a whole number from 0; any other value becomes 0 and unknown keys are dropped. It never throws.
export function buildActivity(raw) {
  const source = asObject(raw);
  return Object.fromEntries(
    ADMIN_ACTIVITY_KEYS.map((key) => {
      const count = toNumber(source[key], 0);
      return [key, Number.isInteger(count) && count > 0 ? count : 0];
    }),
  );
}
