// Import React helpers.
import { useCallback, useState } from 'react';
// Import the loader, the API call, texts and helpers.
import { useRefreshableResource } from './useRefreshableResource';
import { getAdminDashboard } from '../api/adminDashboard.api';
import { adminDashboardText } from '../data/admin/dashboard';
import { buildCsv, downloadTextFile } from '../utils/downloadCsv';

// Period that is selected when the page opens.
const DEFAULT_PERIOD = '30D';
// Texts of the export.
const { exportFileName, exportHeader } = adminDashboardText.toolbar;

// Load the dashboard for the selected period, offer a quiet refresh and export the recent events.
export function useAdminDashboard() {
  // Period that is selected in the toolbar.
  const [period, setPeriod] = useState(DEFAULT_PERIOD);
  // The backend expects the period in lower case; changing it loads everything again, a refresh keeps the old figures on screen.
  const resource = useRefreshableResource(getAdminDashboard, { range: period.toLowerCase() });
  const { data } = resource;

  // Download the events of the audit feed as a CSV file.
  const exportEvents = useCallback(() => {
    if (!data?.events?.length) return;
    const rows = data.events.map((event) => [event.time, event.node, event.event, event.detail, event.status]);
    downloadTextFile(exportFileName, buildCsv(exportHeader, rows));
  }, [data]);

  // Expose the loading state, the selected period and the actions.
  return { ...resource, period, setPeriod, exportEvents };
}
