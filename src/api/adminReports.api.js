// Import the HTTP helpers, the download helper and the model builders.
import { ApiError, apiDelete, apiDownload, apiGet, apiPostJson } from './httpClient';
import { buildReportFileName, buildReportRecord, buildTemplate } from '../utils/buildReportsModel';
import { downloadBlob } from '../utils/downloadBlob';

// Number of archive entries that are requested.
const HISTORY_LIMIT = 20;

// Load the report templates and the archive of earlier reports together.
export async function getAdminReports({ signal } = {}) {
  const [templates, history] = await Promise.all([apiGet('/reports/templates/', { signal }), apiGet('/reports/history/', { query: { limit: HISTORY_LIMIT }, signal })]);
  return {
    templates: (Array.isArray(templates) ? templates : []).map((entry) => buildTemplate(entry)).filter(Boolean),
    history: (Array.isArray(history) ? history : []).map((entry) => buildReportRecord(entry)).filter(Boolean),
  };
}

// Ask the backend to create a report for a period and return the stored report; an answer without a report id is an error.
export async function generateReport({ key, start, end }) {
  const record = buildReportRecord(await apiPostJson('/reports/generate/', { template_key: key, start, end }));
  if (record === null) throw new ApiError({ status: 502 });
  return record;
}

// Load the stored file of a report and save it in the browser under a name made of the key and the period.
export async function downloadStoredReport(record) {
  const { blob } = await apiDownload(`/reports/history/${encodeURIComponent(record.id)}/download/`);
  downloadBlob(buildReportFileName(record.type, record.periodStart, record.periodEnd), blob);
}

// Delete a stored report; the backend answers with an empty body.
export async function deleteReport(record) {
  await apiDelete(`/reports/history/${encodeURIComponent(record.id)}/delete/`);
}
