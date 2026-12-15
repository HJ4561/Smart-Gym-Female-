// Import the shared number converter.
import { toNumber } from './buildDashboardModel';

// Length of one day in milliseconds.
const MS_PER_DAY = 86400000;
// Average number of days in a month, used for the monthly lean mass pace.
const DAYS_PER_MONTH = 30.44;
// Smallest change of a value that still counts as a rise or a fall.
const TREND_THRESHOLD = 0.05;
// Smallest distance in days between the first and the last scan for a monthly pace to be meaningful.
const MIN_INSIGHT_GAP_DAYS = 14;
// Upper case month names used in the chart labels.
const MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// Length in days of every selectable chart range.
export const RANGE_DAYS = { '1M': 30, '3M': 90, '6M': 182, '1Y': 365, ALL: Infinity };

// Tell whether a value is a plain object.
const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Round to one decimal and never return a negative zero.
const roundOneDecimal = (value) => Math.round(value * 10) / 10 + 0;

// Read a YYYY-MM-DD text as a local calendar date at noon, so the day never shifts across a time zone boundary; unreadable input gives null.
function parseLocalDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(toText(value));
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(year, month - 1, day, 12);
  // Reject dates that do not exist, such as February 31, which the date object would silently move to March.
  const isReal = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return isReal ? date : null;
}

// Count the local calendar days of a date since a fixed origin, which makes day differences independent of daylight saving changes.
const dayNumber = (date) => Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY);

// Compare two scans by date and then by id, so the newest record of one day comes last.
function compareScans(a, b) {
  const byDate = a.date.localeCompare(b.date);
  return byDate !== 0 ? byDate : toNumber(a.id) - toNumber(b.id);
}

// Keep the items that look like built scans (an object with a readable date) and order them from the oldest to the newest.
function readableScans(scans) {
  if (!Array.isArray(scans)) return [];
  return scans.filter((scan) => isPlainObject(scan) && parseLocalDate(scan.date) !== null).sort(compareScans);
}

// Convert the body scans of the backend into a clean list, oldest first; items that cannot be used are dropped.
export function buildScans(rawScans) {
  if (!Array.isArray(rawScans)) return [];
  const scans = rawScans.flatMap((raw) => {
    if (!isPlainObject(raw)) return [];
    const date = parseLocalDate(raw.scan_date);
    const bodyFatPercent = toNumber(raw.body_fat_percent);
    const leanMassKg = toNumber(raw.lean_mass_kg);
    // A scan needs a readable date and at least one of the two values the chart is built from.
    if (!date || (bodyFatPercent <= 0 && leanMassKg <= 0)) return [];
    return [
      {
        id: raw.id,
        date: toText(raw.scan_date).slice(0, 10),
        weightKg: toNumber(raw.weight_kg),
        bodyFatPercent,
        leanMassKg,
        fatMassKg: toNumber(raw.fat_mass_kg),
        visceralFatKg: toNumber(raw.visceral_fat_kg),
        notes: toText(raw.notes),
        reportUrl: toText(raw.report_url),
      },
    ];
  });
  return scans.sort(compareScans);
}

// Build the points of the history chart from the scans that lie inside the chosen range.
export function buildHistoryPoints(scans, rangeId, now = new Date()) {
  // An unknown range id behaves like the whole history.
  const days = Object.hasOwn(RANGE_DAYS, rangeId) ? RANGE_DAYS[rangeId] : Infinity;
  const today = dayNumber(now);
  const kept = readableScans(scans).filter((scan) => today - dayNumber(parseLocalDate(scan.date)) <= days);
  if (kept.length === 0) return [];
  // Labels show the year only when the points span more than one year.
  const spansYears = parseLocalDate(kept[0].date).getFullYear() !== parseLocalDate(kept.at(-1).date).getFullYear();
  return kept.map((scan) => {
    const date = parseLocalDate(scan.date);
    const month = MONTH_NAMES[date.getMonth()];
    const suffix = spansYears ? String(date.getFullYear()).slice(-2) : String(date.getDate()).padStart(2, '0');
    return { label: `${month} ${suffix}`, lean: toNumber(scan.leanMassKg), fat: toNumber(scan.bodyFatPercent) };
  });
}

// Describe how a value moved between two measurements: "up", "down" or "steady".
export function describeTrend(first, last) {
  if (typeof first !== 'number' || typeof last !== 'number' || !Number.isFinite(first) || !Number.isFinite(last)) return 'steady';
  // Rounding removes binary floating point noise so that a change of exactly 0.05 counts as steady.
  const change = Number((last - first).toFixed(6));
  if (change > TREND_THRESHOLD) return 'up';
  if (change < -TREND_THRESHOLD) return 'down';
  return 'steady';
}

// Calculate the lean mass gained per month between the first and the latest scan; null when the scans are too few or too close together.
export function buildScanInsight(scans) {
  const ordered = readableScans(scans);
  if (ordered.length < 2) return null;
  const first = ordered[0];
  const last = ordered.at(-1);
  const gapDays = dayNumber(parseLocalDate(last.date)) - dayNumber(parseLocalDate(first.date));
  if (gapDays < MIN_INSIGHT_GAP_DAYS) return null;
  const leanChange = toNumber(last.leanMassKg) - toNumber(first.leanMassKg);
  return { leanPerMonth: roundOneDecimal((leanChange / gapDays) * DAYS_PER_MONTH) };
}

// Calculate how body fat and lean mass changed between the first and the latest scan; null with fewer than two scans.
export function buildScanChanges(scans) {
  const ordered = readableScans(scans);
  if (ordered.length < 2) return null;
  const first = ordered[0];
  const last = ordered.at(-1);
  return {
    bodyFatPercent: roundOneDecimal(toNumber(last.bodyFatPercent) - toNumber(first.bodyFatPercent)),
    leanMassKg: roundOneDecimal(toNumber(last.leanMassKg) - toNumber(first.leanMassKg)),
  };
}
