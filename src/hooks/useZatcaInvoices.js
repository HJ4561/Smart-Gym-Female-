// Import React helpers.
import { useCallback, useState } from 'react';
// Import the API calls, the texts and the shared hooks.
import { downloadZatcaXml, getZatcaDocument, getZatcaDocuments } from '../api/adminZatca.api';
import { adminZatcaText } from '../data/admin/zatca';
import { downloadBlob } from '../utils/downloadBlob';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';
import { t as tr } from '../i18n/translate';

// Delay in milliseconds between the last key press in the search box and the request.
const SEARCH_DELAY = 300;

// Load one document; while no row is open nothing is requested.
async function loadDetail({ id, signal }) {
  if (id === null || id === undefined) return null;
  return getZatcaDocument(id, { signal });
}

// Own the invoice log: the filters, the page, the list, the row that is open with its detail and the file download.
// "initialStatus" is the status filter the tab opens with, for example when a counter tile was pressed.
export function useZatcaInvoices({ initialStatus = '' } = {}) {
  // Filters and page; a change of a filter goes back to page 1.
  const [query, setQueryState] = useState('');
  const [status, setStatusState] = useState(initialStatus);
  const [type, setTypeState] = useState('');
  const [from, setFromState] = useState('');
  const [to, setToState] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(query.trim(), SEARCH_DELAY);

  // Setters that reset the page.
  const setQuery = (value) => {
    setQueryState(value);
    setPage(1);
  };
  const setStatus = (value) => {
    setStatusState(value);
    setPage(1);
  };
  const setType = (value) => {
    setTypeState(value);
    setPage(1);
  };
  const setFrom = (value) => {
    setFromState(value);
    setPage(1);
  };
  const setTo = (value) => {
    setToState(value);
    setPage(1);
  };
  // Put the search and every filter back to "all".
  const reset = () => {
    setQueryState('');
    setStatusState('');
    setTypeState('');
    setFromState('');
    setToState('');
    setPage(1);
  };

  // The list of the current page.
  const list = useRefreshableResource(getZatcaDocuments, { page, q, status, type, from, to });
  // The row that is open (one at a time) and its detail.
  const [openId, setOpenId] = useState(null);
  const detail = useRefreshableResource(loadDetail, { id: openId });
  // Result messages of the download.
  const { notice, show } = useActionNotice();

  // Open a row, or close it when it is already open.
  const toggle = (id) => setOpenId((current) => (current === id ? null : id));

  // Download the signed XML of a document, or its cleared copy, and save it as a file.
  const download = useCallback(
    async (document, { cleared = false } = {}) => {
      try {
        const { blob, filename } = await downloadZatcaXml(document.id, { cleared });
        downloadBlob(filename || tr(`${document.number || document.id}${cleared ? '-cleared' : ''}.xml`), blob);
      } catch (failure) {
        if (failure?.name === 'AbortError') return;
        show('error', failure?.detail || adminZatcaText.invoices.notices.downloadFailed);
      }
    },
    [show],
  );

  // Load the list and the open detail again without a loading state.
  const refreshAll = () => {
    list.refresh();
    if (openId !== null) detail.refresh();
  };

  return {
    query,
    setQuery,
    status,
    setStatus,
    type,
    setType,
    from,
    setFrom,
    to,
    setTo,
    reset,
    page,
    setPage,
    list,
    openId,
    toggle,
    detail,
    download,
    refreshAll,
    notice,
    showNotice: show,
  };
}
