// Import the number converter shared by the data builders.
import { toNumber } from './buildDashboardModel';
import { t as tr } from '../i18n/translate';

// Read a plain object, or an empty object for anything else, so every field access below is safe.
const asObject = (raw) => (raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : {});

// Read a text field; anything that is not text becomes an empty text.
const asText = (value) => (typeof value === 'string' ? value : '');

// Build one report template; the answer is null unless it carries a key.
export function buildTemplate(raw) {
  const source = asObject(raw);
  const key = asText(source.key).trim();
  if (!key) return null;
  return {
    key,
    title: asText(source.title) || key,
    description: asText(source.description),
    format: asText(source.format) || 'CSV',
    // The icon is chosen from the key by a lookup in the texts.
    iconKey: key,
    lastGeneratedAt: asText(source.last_generated_at) || null,
  };
}

// Build one stored report of the archive; the answer is null unless it carries a report id.
export function buildReportRecord(raw) {
  const source = asObject(raw);
  const id = asText(source.report_id).trim();
  if (!id) return null;
  return {
    id,
    name: asText(source.name) || id,
    type: asText(source.report_type),
    period: asText(source.period),
    format: asText(source.format),
    sizeKb: toNumber(source.size_kb),
    rowCount: toNumber(source.row_count),
    periodStart: asText(source.period_start),
    periodEnd: asText(source.period_end),
    generatedAt: asText(source.generated_at),
    by: asText(source.generated_by_name),
  };
}

// Build the name of a downloaded file; only letters, digits and underscores are kept in the key.
export function buildReportFileName(key, start, end) {
  return tr(`${asText(key).replace(/[^A-Za-z0-9_]/g, '_')}_${start}_to_${end}.csv`);
}

// Pick the message to show for a failed request: the first field message, else the detail sentence, else the fallback.
export function getReportErrorMessage(error, fallback) {
  const fieldErrors = asObject(error?.fieldErrors);
  for (const messages of Object.values(fieldErrors)) {
    const first = Array.isArray(messages) ? messages[0] : messages;
    if (typeof first === 'string' && first) return first;
  }
  return typeof error?.detail === 'string' && error.detail ? error.detail : fallback;
}

// Tell whether the end date is not later than the same calendar day two years after the start date; both are "YYYY-MM-DD" texts.
export function isWithinTwoYears(start, end) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(asText(start));
  if (!match || !/^\d{4}-\d{2}-\d{2}$/.test(asText(end))) return false;
  const [, year, month, day] = match;
  // UTC arithmetic keeps daylight saving time out of the calculation.
  const limit = new Date(Date.UTC(Number(year) + 2, Number(month) - 1, Number(day))).toISOString().slice(0, 10);
  return end <= limit;
}
