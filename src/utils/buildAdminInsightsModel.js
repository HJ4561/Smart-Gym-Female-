// Import the number converter shared by the data builders and the address resolver.
import { toNumber } from './buildDashboardModel';
import { resolveAdminPath } from './resolveAdminPath';

// Sort position of every priority; a smaller number is shown first.
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

// Turn any priority word of the backend into "high", "medium" or "low"; "urgent" counts as high and unknown words count as low.
export function normalisePriority(value) {
  // Compare without regard to case and surrounding spaces.
  const word = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (word === 'high' || word === 'urgent') return 'high';
  if (word === 'medium' || word === 'normal') return 'medium';
  return 'low';
}

// Read a plain object, or an empty object for anything else, so every field access below is safe.
const asObject = (raw) => (raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : {});

// Read a text field; anything that is not text becomes an empty text.
const asText = (value) => (typeof value === 'string' ? value : '');

// Build the headline figures of the membership from the answer of the KPI endpoint.
export function buildKpis(raw) {
  const source = asObject(raw);
  return {
    totalMembers: toNumber(source.total_members),
    activeMembers: toNumber(source.active_members),
    newMembers: toNumber(source.new_members_30d),
    lapsed: toNumber(source.lapsed_90d),
    // The average visit is unknown for a new gym, which the backend reports as null.
    avgVisitMinutes: source.avg_visit_minutes === null || source.avg_visit_minutes === undefined ? null : toNumber(source.avg_visit_minutes, null),
    visits: toNumber(source.visits_30d),
    activeVisitors: toNumber(source.active_visitors_30d),
    visitRate: toNumber(source.visit_rate),
  };
}

// Build the monthly series of the growth endpoint; only the newest month is flagged.
export function buildGrowth(list) {
  // A missing or wrongly typed answer gives an empty series.
  if (!Array.isArray(list)) return [];
  return list.map((entry, index) => {
    const item = asObject(entry);
    return {
      // The short month name labels the bars; the long name is the fallback.
      label: asText(item.short) || asText(item.month),
      newMembers: toNumber(item.new_members),
      ended: toNumber(item.ended),
      flag: index === list.length - 1,
    };
  });
}

// Convert one alert or one suggested action into an item of the attention list.
function toAttentionItem(source, kind, index) {
  const item = asObject(source);
  const title = asText(item.title).trim();
  // An entry without a title cannot be shown.
  if (!title) return null;
  return {
    // The kind and the position keep the identifier unique across both sources.
    id: `${kind}-${asText(item.key) || index}`,
    title,
    description: asText(kind === 'alert' ? item.message : item.description),
    actionLabel: kind === 'alert' ? '' : asText(item.action),
    path: resolveAdminPath(item.path),
    priority: normalisePriority(item.priority),
    iconName: asText(item.icon),
    count: kind === 'alert' ? toNumber(item.count) : 0,
  };
}

// Merge the alerts and the suggested actions into one list: high priority first, then medium, then low, keeping the backend order inside a priority.
export function buildAttention({ alerts, insights } = {}) {
  // Alerts come first so they stay ahead of the suggestions that share their priority.
  const alertItems = Array.isArray(asObject(alerts).items) ? alerts.items : Array.isArray(alerts) ? alerts : [];
  const insightItems = Array.isArray(insights) ? insights : [];
  const merged = [...alertItems.map((entry, index) => toAttentionItem(entry, 'alert', index)), ...insightItems.map((entry, index) => toAttentionItem(entry, 'insight', index))].filter(Boolean);
  // A stable sort keeps the original order of items that share a priority.
  return merged
    .map((item, position) => ({ item, position }))
    .sort((a, b) => PRIORITY_ORDER[a.item.priority] - PRIORITY_ORDER[b.item.priority] || a.position - b.position)
    .map(({ item }) => item);
}
