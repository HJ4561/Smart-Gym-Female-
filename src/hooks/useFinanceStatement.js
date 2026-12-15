// Import React helpers.
import { useCallback, useState } from 'react';
// Import the API call, the texts and the shared notice hook.
import { downloadFinanceStatement } from '../api/adminFinance.api';
import { adminFinanceText } from '../data/admin/finance';
import { useActionNotice } from './useActionNotice';

// Own the download of the CSV statement: it covers the whole chosen range, runs one at a time and reports a failure in the page notice.
export function useFinanceStatement(range) {
  // True while the file is being prepared, so the button works only once at a time.
  const [busy, setBusy] = useState(false);
  // Result message of the download.
  const { notice, show } = useActionNotice();

  // Download the statement of the range; a failure shows the sentence of the backend.
  const download = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      await downloadFinanceStatement(range);
    } catch (error) {
      show('error', error?.detail || adminFinanceText.messages.statementError);
    } finally {
      setBusy(false);
    }
  }, [busy, range, show]);

  return { busy, notice, download };
}
