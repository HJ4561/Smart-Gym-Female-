// Import React helpers.
import { useCallback, useRef, useState } from 'react';
// Import the generic loader, the API calls and the texts.
import { useApiResource } from './useApiResource';
import { downloadLedgerCsv, getLedger } from '../api/attendance.api';
import { attendanceText } from '../data/member/attendance';

// Number of visits on one page of the ledger.
const { pageSize } = attendanceText.ledger;

// Adapt the call to the single options object the generic loader passes; declared once so the loader sees a stable function.
const fetchLedger = ({ page, perPage, signal }) => getLedger({ page, perPage }, { signal });

// Own the page of the visit ledger and the CSV export.
export function useAttendanceLedger() {
  // Page number, starting at 1; it only changes when the member moves to another page.
  const [page, setPage] = useState(1);
  // Load the page of the ledger from the backend.
  const { data, loading, error, reload } = useApiResource(fetchLedger, { page, perPage: pageSize });
  // State of the export.
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  // Guard against a second press while the export runs.
  const exportingRef = useRef(false);

  // Download the whole ledger as a CSV file.
  const exportCsv = useCallback(async () => {
    if (exportingRef.current) return;
    exportingRef.current = true;
    setExporting(true);
    setExportError('');
    try {
      await downloadLedgerCsv();
    } catch {
      setExportError(attendanceText.ledger.exportError);
    } finally {
      exportingRef.current = false;
      setExporting(false);
    }
  }, []);

  // Expose the page state and the actions.
  return { page, setPage, data, loading, error, reload, exportCsv, exporting, exportError };
}
