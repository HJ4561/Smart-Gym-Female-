// Import React helpers.
import { useEffect, useMemo, useRef, useState } from 'react';
// Import the API call, the text builder, the download helper and the texts.
import { getTransactionReceipt, getTransactions } from '../api/billing.api';
import { formatReceipt } from '../utils/buildPaymentsModel';
import { downloadTextFile } from '../utils/downloadCsv';
import { paymentsText } from '../data/member/payments';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Number of transactions shown on one page.
const { pageSize, searchDelayMs } = paymentsText.ledger;

// Own the search text, the filters and the page of the transaction ledger, and create receipts.
// "transactions" is the whole ledger; it feeds the method options, while the listed rows come from a request that carries the search, the status, the type and the day range.
export function usePaymentLedger(transactions) {
  // Search text typed by the member, the selected status and type, and the first and last day; an empty value means "no filter".
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const search = useDebouncedValue(query.trim(), searchDelayMs);
  // A range whose first day is after its last day is not sent until it is corrected.
  const rangeInvalid = Boolean(from && to && from > to);
  const sentFrom = rangeInvalid ? '' : from;
  const sentTo = rangeInvalid ? '' : to;
  // Selected payment method; an empty string means all methods.
  const [method, setMethod] = useState('');
  // Page number, starting at 1.
  const [page, setPage] = useState(1);
  // Reference of the transaction whose receipt is being prepared, and the message of the last receipt failure.
  const [receiptBusyId, setReceiptBusyId] = useState(null);
  const [receiptError, setReceiptError] = useState('');
  // References whose receipt request is running, so a second press on the same row is ignored at once.
  const busyRef = useRef(new Set());

  // Payment methods that appear in the ledger, used as filter options.
  const methods = useMemo(() => [...new Set(transactions.map((transaction) => transaction.method).filter(Boolean))], [transactions]);

  // Load the narrowed list; a changed search or filter cancels the older request.
  const list = useRefreshableResource(getTransactions, { q: search, status, type, from: sentFrom, to: sentTo });
  const { refresh } = list;

  // Load the list again, without a loading state, when the whole ledger changes, for example after a payment.
  const previousTransactions = useRef(transactions);
  useEffect(() => {
    if (previousTransactions.current === transactions) return;
    previousTransactions.current = transactions;
    refresh();
  }, [transactions, refresh]);

  // The method is chosen among the methods of the whole ledger and applied to the rows that came back.
  const filtered = useMemo(() => (list.data ?? []).filter((transaction) => !method || transaction.method === method), [list.data, method]);

  // Total number of pages; there is always at least one page.
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  // Keep the page inside the valid range when the list becomes shorter.
  const currentPage = Math.min(page, pageCount);
  // Transactions of the current page.
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Changing the search text or a filter always returns to the first page.
  const changeQuery = (value) => {
    setQuery(value);
    setPage(1);
  };
  const changeMethod = (value) => {
    setMethod(value);
    setPage(1);
  };
  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };
  const changeType = (value) => {
    setType(value);
    setPage(1);
  };
  const changeFrom = (value) => {
    setFrom(value);
    setPage(1);
  };
  const changeTo = (value) => {
    setTo(value);
    setPage(1);
  };
  // Number of day filters that are set, and a way to clear them.
  const dateFilterCount = [from, to].filter(Boolean).length;
  const clearDates = () => {
    setFrom('');
    setTo('');
    setPage(1);
  };

  // Load the full details of one transaction and download them as a plain text receipt.
  const downloadReceipt = async (transaction) => {
    // Ignore a second press on a row whose receipt is already being prepared.
    if (busyRef.current.has(transaction.reference)) return;
    busyRef.current.add(transaction.reference);
    setReceiptBusyId(transaction.reference);
    setReceiptError('');
    try {
      const detail = await getTransactionReceipt(transaction.reference);
      // File names keep letters, digits, dots, dashes and underscores only.
      const safeReference = transaction.reference.replace(/[^\w.-]/g, '_');
      downloadTextFile(`smartgym-receipt-${safeReference}.txt`, formatReceipt(detail), 'text/plain;charset=utf-8');
    } catch {
      // The page keeps working; only a short message is shown above the table.
      setReceiptError(paymentsText.ledger.receiptError);
    } finally {
      busyRef.current.delete(transaction.reference);
      setReceiptBusyId(null);
    }
  };

  // Expose the state, the result and the actions.
  return {
    query,
    changeQuery,
    method,
    changeMethod,
    methods,
    status,
    changeStatus,
    type,
    changeType,
    from,
    changeFrom,
    to,
    changeTo,
    rangeInvalid,
    dateFilterCount,
    clearDates,
    loading: list.loading,
    error: list.error,
    reload: list.reload,
    visible,
    total: filtered.length,
    page: currentPage,
    pageCount,
    pageSize,
    setPage,
    downloadReceipt,
    receiptError,
    receiptBusyId,
  };
}
