// Import the generic loader, the API call, texts and helpers.
import { useApiResource } from './useApiResource';
import { getAdminInsights } from '../api/adminInsights.api';
import { adminInsightsText } from '../data/admin/insights';
import { buildCsv, downloadTextFile } from '../utils/downloadCsv';
import { t as tr } from '../i18n/translate';

// Texts of the export.
const { exportFileName, exportHeader } = adminInsightsText.header;

// Load the membership insights and export the headline figures with the monthly series as a CSV file.
export function useAdminInsights() {
  // Load the report.
  const resource = useApiResource(getAdminInsights);
  const { data } = resource;

  // Download one row per headline figure, then one row per month of both series.
  const exportReport = () => {
    if (!data) return;
    const { kpis, growth } = data;
    const rows = [
      ['Active members', kpis.activeMembers],
      ['Total accounts', kpis.totalMembers],
      ['New members (30 days)', kpis.newMembers],
      ['Lapsed (90 days)', kpis.lapsed],
      ['Visited the gym (%)', kpis.visitRate],
      ['Active visitors (30 days)', kpis.activeVisitors],
      ['Visits (30 days)', kpis.visits],
      // The average visit is empty when the backend has no value yet.
      ['Average visit (minutes)', kpis.avgVisitMinutes ?? ''],
      ...growth.map((month) => [tr(`New members ${month.label}`), month.newMembers]),
      ...growth.map((month) => [tr(`Lapsed ${month.label}`), month.ended]),
    ];
    downloadTextFile(exportFileName, buildCsv(exportHeader, rows));
  };

  // Expose the loading state, the data and the export action.
  return { ...resource, exportReport };
}
