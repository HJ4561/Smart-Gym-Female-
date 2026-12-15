// Import React helpers.
import { useCallback, useMemo, useRef, useState } from 'react';
// Import the API calls, hooks and texts.
import { approveAdminRegistration, bulkApproveAdminRegistrations, getAdminRegistrations, getAdminRegistrationStats, rejectAdminRegistration } from '../api/adminRegistrations.api';
import { ApiError } from '../api/httpClient';
import { adminRegistrationsText } from '../data/admin/registrations';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';
import { useAddressQuery, useApplyAddressQuery } from './useAddressQuery';

// Texts and options of the queue.
const { messages, table } = adminRegistrationsText;
// Time in milliseconds that the search text must stay unchanged before it is sent.
const SEARCH_DELAY_MS = 400;
// Notice that shows nothing.
const NO_NOTICE = { status: 'idle', message: '', details: [] };

// Describe a failed request as a sentence: the backend sentence when there is one.
function describeError(error) {
  if (error instanceof ApiError) return error.detail || Object.values(error.fieldErrors ?? {}).flat().filter((item) => typeof item === 'string')[0] || error.message;
  return messages.error;
}

// Own the registration queue: the status chip, the search, the browser paging, the open panel, the decisions, the bulk approval with its confirmation dialog and the result messages.
export function useRegistrationQueue() {
  // Selected chip, typed search text and page number (starting at 1).
  const [filter, setFilterState] = useState('all');
  const addressQuery = useAddressQuery();
  const [query, setQueryState] = useState(addressQuery);
  const [page, setPageState] = useState(1);
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  // The list and the statistics; both can be reloaded quietly.
  const list = useRefreshableResource(getAdminRegistrations, { status: filter, search });
  const stats = useRefreshableResource(getAdminRegistrationStats);
  // Open panel ({ id, kind }), the result message, the running flag and the bulk scope waiting for confirmation ('today', 'all' or '').
  const [panel, setPanel] = useState(null);
  const [notice, setNotice] = useState(NO_NOTICE);
  const [busy, setBusy] = useState(false);
  const [pendingBulk, setPendingBulk] = useState('');
  // Refusal of the reject form, which stays inside the form.
  const [rejectError, setRejectError] = useState('');
  // Blocks a second request before the next render.
  const runningRef = useRef(false);

  // Close the bulk confirmation dialog without approving anything.
  const disarm = useCallback(() => setPendingBulk(''), []);

  // Rows of the page: the result is paged in the browser.
  const registrations = list.data?.registrations ?? [];
  const total = registrations.length;
  const pageCount = Math.max(1, Math.ceil(total / table.pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * table.pageSize;
  const visible = registrations.slice(firstIndex, firstIndex + table.pageSize);

  // Numbers of the chips: one per status and the sum for "All".
  const counts = useMemo(() => (stats.data ? { all: stats.data.pending + stats.data.paid + stats.data.approved + stats.data.rejected, pending: stats.data.pending, payment_confirmed: stats.data.paid, approved: stats.data.approved, rejected: stats.data.rejected } : null), [stats.data]);

  // Change the chip or the search text: back to the first page, panels closed, bulk confirmation dialog closed.
  const setFilter = (value) => {
    disarm();
    setPanel(null);
    setPageState(1);
    setFilterState(value);
  };
  const setQuery = (value) => {
    disarm();
    setPanel(null);
    setPageState(1);
    setQueryState(value);
  };
  useApplyAddressQuery(addressQuery, setQuery);
  const setPage = (value) => {
    disarm();
    setPanel(null);
    setPageState(value);
  };

  // Open the panel of a row; a second press on the same panel closes it.
  const togglePanel = (id, kind) => {
    disarm();
    setRejectError('');
    setPanel((current) => (current && current.id === id && current.kind === kind ? null : { id, kind }));
  };
  const closePanel = () => {
    setRejectError('');
    setPanel(null);
  };

  // Reload the list and the statistics without a loading state.
  const refreshAll = () => {
    list.refresh();
    stats.refresh();
  };

  // Run one request at a time; "task" returns the notice to show, and a refusal becomes an error notice.
  const runExclusive = async (task, { onRefusal } = {}) => {
    if (runningRef.current) return false;
    runningRef.current = true;
    setBusy(true);
    try {
      setNotice(await task());
      refreshAll();
      return true;
    } catch (error) {
      if (error?.name === 'AbortError') return false;
      const sentence = describeError(error);
      if (onRefusal) onRefusal(sentence);
      else setNotice({ status: 'error', message: sentence, details: [] });
      return false;
    } finally {
      runningRef.current = false;
      setBusy(false);
    }
  };

  // Approve one signup whose payment is confirmed.
  const approve = (registration) => {
    disarm();
    return runExclusive(async () => {
      await approveAdminRegistration({ id: registration.id });
      return { status: 'success', message: messages.approved(registration), details: [] };
    });
  };

  // Reject one signup; a refusal stays inside the reject form.
  const reject = async (registration, { reason, refund }) => {
    disarm();
    setRejectError('');
    const done = await runExclusive(
      async () => {
        const result = await rejectAdminRegistration({ id: registration.id, reason, refund });
        return { status: 'success', message: messages.rejected(registration, result.refunded), details: [] };
      },
      { onRefusal: setRejectError },
    );
    if (done) setPanel(null);
    return done;
  };

  // Press a bulk button: the confirmation dialog opens and nothing is sent yet.
  const pressBulk = (scope) => {
    if (runningRef.current) return;
    setPendingBulk(scope);
  };

  // Approve after the person confirmed in the dialog; the result, including "nothing to approve", is shown in the notice.
  const confirmBulk = () => {
    const onlyToday = pendingBulk === 'today';
    return runExclusive(async () => {
      const result = await bulkApproveAdminRegistrations({ onlyToday });
      setPendingBulk('');
      if (result.approved === 0 && result.failed === 0) return { status: 'success', message: messages.bulkNone(onlyToday), details: [] };
      return { status: result.failed > 0 ? 'error' : 'success', message: messages.bulk(result.approved, result.failed), details: result.failedTexts };
    }).then((done) => {
      // A refused request also closes the dialog, so the error notice behind it can be read.
      setPendingBulk('');
      return done;
    });
  };

  return {
    filter,
    setFilter,
    query,
    setQuery,
    page: currentPage,
    setPage,
    pageCount,
    firstIndex,
    total,
    visible,
    counts,
    stats: stats.data,
    loading: list.loading,
    error: list.error,
    reload: list.reload,
    panel,
    togglePanel,
    closePanel,
    rejectError,
    busy,
    notice,
    pendingBulk,
    pressBulk,
    confirmBulk,
    cancelBulk: disarm,
    approve,
    reject,
  };
}
