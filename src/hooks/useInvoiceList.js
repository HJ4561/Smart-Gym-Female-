// Import React helpers.
import { useEffect, useRef, useState } from 'react';
// Import the text builder, the download helper and the texts.
import { formatInvoiceText } from '../utils/buildPaymentsModel';
import { downloadTextFile } from '../utils/downloadCsv';
import { paymentsText } from '../data/member/payments';

// Number of invoices shown on one page.
const { pageSize } = paymentsText.invoices;
// Time during which a second press on the same download button is ignored, in milliseconds.
const DOWNLOAD_LOCK_MS = 800;

// Own the page of the invoice list and the download of one invoice as a text file.
export function useInvoiceList(invoices) {
  // Page number, starting at 1.
  const [page, setPage] = useState(1);
  // Invoice numbers whose download was just started.
  const lockedRef = useRef(new Set());
  // Timers that release the locks, kept so they can be cleared when the card closes.
  const timersRef = useRef([]);

  // Clear every pending lock timer when the card closes.
  useEffect(() => () => timersRef.current.forEach(clearTimeout), []);

  // Total number of pages; there is always at least one page.
  const pageCount = Math.max(1, Math.ceil(invoices.length / pageSize));
  // Keep the page inside the valid range when the list becomes shorter.
  const currentPage = Math.min(page, pageCount);
  // Invoices of the current page.
  const visible = invoices.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Save one invoice as a text file; a second press on the same invoice right after the first one is ignored.
  const download = (invoice) => {
    if (lockedRef.current.has(invoice.number)) return;
    lockedRef.current.add(invoice.number);
    // Release the lock after a short time so the member can download the file again later.
    timersRef.current.push(setTimeout(() => lockedRef.current.delete(invoice.number), DOWNLOAD_LOCK_MS));
    // File names keep letters, digits, dots, dashes and underscores only.
    const safeNumber = invoice.number.replace(/[^\w.-]/g, '_');
    downloadTextFile(`smartgym-invoice-${safeNumber}.txt`, formatInvoiceText(invoice), 'text/plain;charset=utf-8');
  };

  // Expose the state, the result and the actions.
  return { visible, page: currentPage, pageCount, setPage, total: invoices.length, download };
}
