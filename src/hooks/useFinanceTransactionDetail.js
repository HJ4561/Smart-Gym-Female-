// Import React helpers.
import { useCallback, useRef, useState } from 'react';
// Import the API calls and the shared notice hook.
import { emailReceipt, getAdminTransaction } from '../api/adminFinance.api';
import { useActionNotice } from './useActionNotice';
import { t as tr } from '../i18n/translate';

// Message shown when the backend gives no readable reason.
const RECEIPT_FALLBACK = tr('The receipt could not be sent. Please try again.');

// Own the detail drawer of the ledger: which transaction is open, the detail that was loaded for each one, and the receipt button.
export function useFinanceTransactionDetail() {
  // The ledger row whose drawer is open, or null; the row is kept so the drawer stays complete while the ledger reloads.
  const [current, setCurrent] = useState(null);
  // Detail by reference: { status: "loading" | "ready" | "error", data }; a transaction is loaded only once.
  const [cache, setCache] = useState({});
  // True while a receipt is being sent, so the button works only once at a time.
  const [sending, setSending] = useState(false);
  // Result message of the receipt.
  const { notice, show } = useActionNotice();
  // Detail requests that are running, to avoid sending the same one twice.
  const runningRef = useRef(new Set());

  // Load the detail of a transaction unless it is loading already.
  const load = useCallback((transaction) => {
    const { reference } = transaction;
    if (runningRef.current.has(reference)) return;
    runningRef.current.add(reference);
    setCache((current) => ({ ...current, [reference]: { status: 'loading', data: null } }));
    getAdminTransaction({ id: transaction.id, reference })
      .then((data) => setCache((current) => ({ ...current, [reference]: { status: 'ready', data } })))
      .catch(() => setCache((current) => ({ ...current, [reference]: { status: 'error', data: null } })))
      .finally(() => runningRef.current.delete(reference));
  }, []);

  // Open the drawer of a transaction; a detail that is already loaded is shown from the cache.
  const open = useCallback(
    (transaction) => {
      setCurrent(transaction);
      const cached = cache[transaction.reference];
      if (!cached || cached.status === 'error') load(transaction);
    },
    [cache, load],
  );

  // Close the drawer.
  const close = useCallback(() => setCurrent(null), []);

  // Load the detail again after a failure.
  const retry = useCallback((transaction) => load(transaction), [load]);

  // Send the receipt of a transaction by e-mail; the notice shows the sentence of the backend on success and on failure.
  const sendReceipt = useCallback(
    async (transaction) => {
      if (sending) return;
      setSending(true);
      try {
        const detail = await emailReceipt({ id: transaction.id, reference: transaction.reference });
        show('success', detail || tr('The receipt was sent.'));
      } catch (error) {
        show('error', error?.detail || RECEIPT_FALLBACK);
      } finally {
        setSending(false);
      }
    },
    [sending, show],
  );

  return { current, cache, open, close, retry, sendReceipt, sending, notice };
}
