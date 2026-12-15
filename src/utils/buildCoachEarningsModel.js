// Import the number reader shared with the other models.
import { toNumber } from './buildDashboardModel';
import { coachEarningsText } from '../data/coach/earnings';

// Short English month names, January first.
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

// Build one block of earnings; a missing figure counts as 0.
function buildBlock(raw) {
  const source = isObject(raw) ? raw : {};
  return { sessions: toNumber(source.sessions), courses: toNumber(source.courses), videos: toNumber(source.videos), classes: toNumber(source.classes), total: toNumber(source.total) };
}

// Build one month of the chart from a "YYYY-MM" text; a bad month text gives null.
function buildMonth(raw) {
  const source = isObject(raw) ? raw : {};
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(typeof source.month === 'string' ? source.month.trim() : '');
  if (!match) return null;
  return { month: match[0], label: MONTH_NAMES[Number(match[2]) - 1], value: toNumber(source.total) };
}

// Build the answer of the earnings endpoint into { last30, allTime, months }; the months are the last six in time order.
// It never throws for missing or wrongly typed parts.
export function buildCoachEarnings(raw) {
  const source = isObject(raw) ? raw : {};
  const months = (Array.isArray(source.by_month) ? source.by_month : []).map(buildMonth).filter(Boolean).sort((a, b) => a.month.localeCompare(b.month));
  return { last30: buildBlock(source.last_30_days), allTime: buildBlock(source.all_time), months: months.slice(-coachEarningsText.chart.months) };
}
