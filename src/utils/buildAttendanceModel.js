// Import the shared number converter.
import { toNumber } from './buildDashboardModel';

// Number of hours of a day; the hourly curve always has one value per hour.
const HOURS_PER_DAY = 24;
// Number of zones that are listed.
const ZONE_LIMIT = 3;

// Convert a value into trimmed text; numbers become their text form and anything else becomes an empty string.
function toText(value) {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Tell whether an identifier is present.
function hasId(value) {
  return value !== undefined && value !== null && value !== '';
}

// Limit a number to a range.
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// Read a summary value that may be a number or a text; anything else becomes an empty text.
function readValue(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  return typeof value === 'string' ? value.trim() : '';
}

// Convert one block of the summary into the shape of a statistic card.
function buildStatBlock(raw) {
  const block = isPlainObject(raw) ? raw : {};
  return {
    value: readValue(block.value),
    unit: toText(block.unit),
    footer: toText(block.footer),
    footerRight: toText(block.footer_right),
    progress: clamp(toNumber(block.progress), 0, 100),
  };
}

// Convert the summary answer into the four statistic blocks and the total number of check-ins.
export function buildStats(raw) {
  const source = isPlainObject(raw) ? raw : {};
  return {
    streak: buildStatBlock(source.current_streak),
    month: buildStatBlock(source.month_check_ins),
    hours: buildStatBlock(source.workout_hours),
    prime: buildStatBlock(source.prime_window),
    total: toNumber(source.total_check_ins),
  };
}

// Read an hour of the day as a whole number from 0 to 23, or null when it is missing or out of range.
function readHour(value) {
  const hour = toNumber(value, null);
  return hour !== null && Number.isInteger(hour) && hour >= 0 && hour < HOURS_PER_DAY ? hour : null;
}

// Convert the hourly answer: the gym-wide curve scaled to 0 to 100 against its busiest hour, and the hours that are worth naming.
export function buildHourly(raw) {
  const source = isPlainObject(raw) ? raw : {};
  const counts = new Array(HOURS_PER_DAY).fill(0);
  // A list that is not a list leaves every count at zero.
  if (Array.isArray(source.campus)) {
    source.campus.forEach((entry) => {
      const hour = isPlainObject(entry) ? readHour(entry.hour) : null;
      if (hour !== null) counts[hour] = Math.max(0, toNumber(entry.count));
    });
  }
  const largest = Math.max(...counts);
  const curve = counts.map((count) => (largest > 0 ? Math.round((count / largest) * 100) : 0));

  return {
    curve,
    peakHour: readHour(source.peak_hour),
    campusPeakHour: readHour(source.campus_peak_hour),
    quietHour: readHour(source.quiet_hour),
  };
}

// Convert the heatmap answer of one year; days outside the year or after today are marked as out of range and never counted.
export function buildHeatmap(raw, year) {
  const rawWeeks = isPlainObject(raw) && Array.isArray(raw.weeks) ? raw.weeks : [];
  let total = 0;
  const weeks = rawWeeks
    .filter(Array.isArray)
    .map((week) =>
      week.map((entry) => {
        const day = isPlainObject(entry) ? entry : {};
        const date = toText(day.date);
        const sessions = Math.max(0, toNumber(day.count));
        const inRange = isPlainObject(entry) && day.is_future !== true && date.startsWith(`${year}-`);
        if (inRange) total += sessions;
        return { date, sessions, level: clamp(Math.round(toNumber(day.level)), 0, 4), inRange };
      }),
    );
  return { year, total, weeks };
}

// Convert the milestones of the backend; only items with an id are kept.
export function buildMilestones(list) {
  if (!Array.isArray(list)) return [];
  return list.flatMap((item) => {
    if (!isPlainObject(item) || !hasId(item.id)) return [];
    const targetDays = toNumber(item.target_days);
    const currentDays = toNumber(item.current_days);
    const claimed = toText(item.status).toLowerCase() === 'claimed';

    return [
      {
        id: item.id,
        tier: toText(item.tier),
        title: toText(item.title),
        description: toText(item.description),
        iconName: toText(item.icon),
        targetDays,
        currentDays,
        daysLeft: toNumber(item.days_left),
        rewardValue: toText(item.reward_value),
        rewardCode: toText(item.reward_code),
        claimed,
        claimable: !claimed && targetDays > 0 && currentDays >= targetDays,
        percent: targetDays > 0 ? Math.min(100, Math.round((currentDays / targetDays) * 100)) : 0,
      },
    ];
  });
}

// Convert the most visited zones: at most three, each with its share of the three counts.
export function buildZones(list) {
  if (!Array.isArray(list)) return [];
  const zones = list.filter(isPlainObject).slice(0, ZONE_LIMIT);
  const sum = zones.reduce((total, zone) => total + Math.max(0, toNumber(zone.count)), 0);
  return zones.map((zone, index) => {
    const count = Math.max(0, toNumber(zone.count));
    return {
      id: `${toText(zone.tag) || toText(zone.title) || 'zone'}-${index}`,
      name: toText(zone.title),
      count,
      percent: sum > 0 ? Math.round((count / sum) * 100) : 0,
    };
  });
}

// Convert one row of the visit ledger; the backend prepares every display text.
function buildLedgerRow(raw, index) {
  const row = isPlainObject(raw) ? raw : {};
  return {
    id: hasId(row.id) ? row.id : `visit-${index}`,
    date: toText(row.date),
    status: toText(row.status),
    statusType: toText(row.statusType),
    entry: toText(row.entry),
    exit: toText(row.exit),
    exitActive: row.exitActive === true,
    duration: toText(row.duration),
    durationActive: row.durationActive === true,
    zones: (Array.isArray(row.zones) ? row.zones : []).map(toText).filter(Boolean).join(', '),
    reps: toText(row.reps),
    volume: toText(row.volume),
  };
}

// Convert one page of the visit ledger together with its paging numbers.
export function buildLedger(raw) {
  const source = isPlainObject(raw) ? raw : {};
  const rows = (Array.isArray(source.results) ? source.results : []).map(buildLedgerRow);
  const total = Math.max(0, toNumber(source.total));
  const perPage = Math.max(0, Math.floor(toNumber(source.per_page)));
  const reportedPages = Math.floor(toNumber(source.total_pages));
  // Use the page count of the backend; calculate it from the other numbers when it is missing.
  const calculatedPages = perPage > 0 ? Math.ceil(total / perPage) : 1;

  return {
    rows,
    total,
    page: Math.max(1, Math.floor(toNumber(source.page, 1))),
    perPage,
    totalPages: Math.max(1, reportedPages > 0 ? reportedPages : calculatedPages),
  };
}

// Find the visit that has no check-out time yet; returns null when every visit is closed.
export function buildOpenVisit(list) {
  if (!Array.isArray(list)) return null;
  const open = list.find((item) => isPlainObject(item) && hasId(item.id) && item.check_out_time === null);
  if (!open) return null;
  return { id: open.id, facility: toText(open.facility), zone: toText(open.zone), checkInTime: toText(open.check_in_time) };
}

// Format a date-time text as the local clock time HH:MM; an unreadable text gives an empty text.
export function formatClock(isoText) {
  const time = typeof isoText === 'string' ? Date.parse(isoText) : NaN;
  if (Number.isNaN(time)) return '';
  const date = new Date(time);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
