// Import the number converter and the clock formatter of the gym time zone.
import { toNumber } from './buildDashboardModel';
import { formatGymClockSeconds } from './formatSessionTime';

// Currency of every amount on the dashboard.
const CURRENCY = 'SAR';
// Number of hours in a day; every curve of the chart has exactly this many values.
const HOURS_PER_DAY = 24;

// Read a plain object, or an empty object for anything else, so every field access below is safe.
const asObject = (raw) => (raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : {});

// Read a text field; anything that is not text becomes an empty text.
const asText = (value) => (typeof value === 'string' ? value : '');

// Turn a list of { hour, count } entries into 24 counts ordered by hour; a missing or invalid hour counts as zero.
function toHourlyCounts(list) {
  const counts = Array.from({ length: HOURS_PER_DAY }, () => 0);
  if (!Array.isArray(list)) return counts;
  list.forEach((entry) => {
    const item = asObject(entry);
    const hour = toNumber(item.hour, -1);
    // Only whole hours from 0 to 23 belong to the chart.
    if (Number.isInteger(hour) && hour >= 0 && hour < HOURS_PER_DAY) counts[hour] = Math.max(0, toNumber(item.count));
  });
  return counts;
}

// Find the hour with the most check-ins today; the earliest hour wins a tie and a day without check-ins has no peak.
function findPeak(todayCounts) {
  const best = Math.max(...todayCounts);
  if (best <= 0) return null;
  return { hour: todayCounts.indexOf(best), checkIns: best };
}

// Build the revenue streams of the revenue card; a missing percent is calculated from the total and never becomes NaN.
function buildStreams(list) {
  if (!Array.isArray(list)) return [];
  const rows = list.map((entry) => asObject(entry)).map((entry) => ({ label: asText(entry.label), value: toNumber(entry.value), rawPercent: entry.percent }));
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  return rows.map((row) => ({ label: row.label, value: row.value, percent: toNumber(row.rawPercent, total > 0 ? (row.value / total) * 100 : 0) }));
}

// Build one card per zone of the heatmap: name, and the load as a whole percent between 0 and 100.
export function buildZones(raw) {
  const zones = asObject(raw).zones;
  if (!Array.isArray(zones)) return [];
  return zones
    .map((entry, index) => {
      const zone = asObject(entry);
      const name = asText(zone.title).trim() || asText(zone.sectorLabel).trim();
      // The backend sends the load in percent as "width".
      const percent = Math.min(100, Math.max(0, Math.round(toNumber(zone.width))));
      return { id: asText(zone.sector) || `${name}-${index}`, name, percent };
    })
    // A zone without a name cannot be shown.
    .filter((zone) => zone.name !== '');
}

// Convert the audit feed into table rows; the time is shown on the clock of the gym and the tone follows the alert flag and the status type.
export function buildEvents(list) {
  if (!Array.isArray(list)) return [];
  return list.map((entry, index) => {
    const item = asObject(entry);
    const event = asText(item.event).trim();
    const detail = asText(item.detail).trim();
    // The sentence is made of what happened and the detail that belongs to it; empty parts are left out.
    const text = [event, detail].filter(Boolean).join(' — ');
    // An alert is always dangerous, an "ok" entry is a success and anything else stays neutral.
    const tone = item.isAlert === true ? 'danger' : asText(item.statusType) === 'ok' ? 'success' : 'neutral';
    return {
      id: `${asText(item.timestamp) || asText(item.time)}-${index}`,
      // The moment comes from the timestamp and is shown with seconds; the plain time of the backend is only a fallback.
      time: formatGymClockSeconds(item.timestamp) || asText(item.time),
      node: asText(item.node),
      text,
      event,
      detail,
      status: asText(item.status),
      tone,
    };
  });
}

// Load level of a facility from its utilization in percent; the limits are the ones of the busy zones legend.
function levelOf(percent) {
  if (percent > 85) return 'critical';
  if (percent >= 60) return 'elevated';
  return 'optimal';
}

// Read every facility node: name, people inside now, visits today, capacity, utilization and load status; a node without a name is dropped.
// A node without capacity is kept, because the admin must see every facility even before its capacity is configured.
function buildAreas(nodes) {
  // The list may arrive as a plain array or inside a paged answer.
  const list = Array.isArray(nodes) ? nodes : Array.isArray(asObject(nodes).results) ? nodes.results : [];
  return list
    .map((entry, index) => {
      const node = asObject(entry);
      const name = asText(node.name).trim() || asText(node.title).trim() || asText(node.label).trim();
      // The people inside right now are sent as "active_now"; older answers used other names.
      const current = Math.max(0, toNumber(node.active_now ?? node.current ?? node.count ?? node.occupancy));
      const capacity = Math.max(0, toNumber(node.capacity));
      // The utilization of the backend is used when it is a number; otherwise it is calculated, and it is zero without capacity.
      const calculated = capacity > 0 ? (current / capacity) * 100 : 0;
      const percent = Math.min(100, Math.max(0, Math.round(typeof node.utilization === 'number' ? node.utilization : calculated)));
      // The status of the backend is shown as sent; without it the level follows the utilization.
      const level = asText(node.status).trim().toLowerCase() || levelOf(percent);
      return { id: `${name}-${index}`, name, current, capacity, visitsToday: Math.max(0, toNumber(node.visits_today)), percent, level };
    })
    .filter((area) => area.name !== '');
}

// Build the facility card: the overall load of the gym and the load of every facility.
export function buildFacility(occupancy, nodes) {
  const source = asObject(occupancy);
  const current = Math.max(0, toNumber(source.current));
  const capacity = Math.max(0, toNumber(source.capacity));
  const areas = buildAreas(nodes);
  return {
    status: asText(source.label),
    current,
    capacity,
    // Without a capacity the utilization is zero instead of missing.
    percent: capacity > 0 ? Math.min(100, Math.round((current / capacity) * 100)) : 0,
    areas,
    // Number of facility nodes of the gym.
    nodeCount: areas.length,
  };
}

// Combine every answer of the dashboard into the model the page shows; a part that was not loaded stays null and nothing throws.
export function buildDashboard({ overview, flow, heatmap, audit, nodes, occupancy } = {}, now = new Date()) {
  const overviewSource = asObject(overview);
  const members = asObject(overviewSource.members);
  const revenue = asObject(overviewSource.revenue);
  const activity = asObject(overviewSource.activity);
  const content = asObject(overviewSource.content);
  const flowSource = asObject(flow);
  const summary = asObject(flowSource.summary);
  const curves = asObject(flowSource.flow);
  // The moment the answers arrived in the browser.
  const moment = new Date(now);
  const hourlyToday = toHourlyCounts(curves.today);
  const hasHeatmap = heatmap !== null && heatmap !== undefined;

  return {
    currency: CURRENCY,
    updatedAt: Number.isNaN(moment.getTime()) ? new Date().toISOString() : moment.toISOString(),
    checkInsToday: toNumber(activity.check_ins_today),
    members: { active: toNumber(members.active_memberships), total: toNumber(members.total), expiringSoon: toNumber(members.expiring_soon) },
    content: { live: toNumber(content.active_courses), pending: toNumber(content.pending_approvals) },
    figures: {
      // The overview names the range of the figures; the flow summary is the fallback.
      label: asText(revenue.range_label) || asText(summary.range_label),
      revenue: {
        // Despite its name the backend field holds the revenue of the chosen range.
        total: toNumber(revenue.last_30d),
        payments: toNumber(revenue.transaction_count),
        streams: buildStreams(flowSource.revenue_streams),
        averagePerMember: toNumber(summary.avg_per_member),
        annualRunRate: toNumber(summary.arr),
      },
      workouts: toNumber(activity.workouts_30d),
      shopOrders: toNumber(activity.orders_30d),
    },
    hourly: { today: hourlyToday, average: toHourlyCounts(curves.rolling_mean) },
    peak: findPeak(hourlyToday),
    zones: hasHeatmap ? buildZones(heatmap) : null,
    totalToday: hasHeatmap ? toNumber(asObject(heatmap).total_today) : null,
    activeNow: hasHeatmap && Number.isFinite(toNumber(asObject(heatmap).active_now, Number.NaN)) ? toNumber(asObject(heatmap).active_now) : null,
    events: audit === null || audit === undefined ? null : buildEvents(audit),
    // The facility card needs both the overall load and the node list.
    facility: occupancy === null || occupancy === undefined || nodes === null || nodes === undefined ? null : buildFacility(occupancy, nodes),
  };
}
