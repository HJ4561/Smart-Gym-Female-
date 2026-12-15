// Import React helpers.
import { useState } from 'react';
// Import the API calls, the texts and the shared hooks.
import { changeCoachSession, getCoachSessions, setCoachSessionStatus } from '../api/coachSessions.api';
import { coachSessionsText } from '../data/coach/sessions';
import { adminTrainerSessionsText } from '../data/admin/trainerSessions';
import { filterCoachSessions } from '../utils/filterCoachSessions';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts and options of the session list.
const { tabs, messages, pagination } = coachSessionsText;
// Messages shown after a delay, a move or a change of details.
const { changed } = adminTrainerSessionsText.messages;
// Quiet time in milliseconds after the last key press before the search is sent.
const SEARCH_DELAY_MS = 350;

// Own the 1-on-1 sessions of the coach: the tab, the search and filters, the list, the browser page, the cancel question, the change drawer, the notices and the status actions.
export function useCoachSessions() {
  // Selected tab; it decides the scope that is sent.
  const [tab, setTab] = useState(tabs.items[0].id);
  const scope = tabs.items.find((item) => item.id === tab)?.scope ?? 'upcoming';

  // Search text, status and day range; an empty text means "no filter".
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  // A range whose first day is after its last day is not sent until it is corrected.
  const rangeInvalid = Boolean(from && to && from > to);
  const sentFrom = rangeInvalid ? '' : from;
  const sentTo = rangeInvalid ? '' : to;
  const filters = { q: search, status, from: sentFrom, to: sentTo };

  // Load the list; a changed tab or filter cancels the older request.
  const list = useRefreshableResource(getCoachSessions, { scope, ...filters });

  // Rows of the list; the replacement of one row after a change is the only copy that is kept besides the resource.
  const [rows, setRows] = useState([]);
  const [source, setSource] = useState(null);
  if (list.data !== source) {
    setSource(list.data);
    setRows(filterCoachSessions(list.data ?? [], filters));
  }

  // Browser page; it returns to the first page whenever the tab, the search or a filter changes.
  const [page, setPage] = useState(1);
  const pageKey = `${tab}|${search}|${status}|${sentFrom}|${sentTo}`;
  const [lastPageKey, setLastPageKey] = useState(pageKey);
  if (pageKey !== lastPageKey) {
    setLastPageKey(pageKey);
    setPage(1);
  }
  const pageCount = Math.max(1, Math.ceil(rows.length / pagination.pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * pagination.pageSize;
  const visible = rows.slice(firstIndex, firstIndex + pagination.pageSize);

  // Id of the session that waits for the cancel question and the result message of the last action.
  const [cancelId, setCancelId] = useState(null);
  const { notice, show } = useActionNotice();
  const rowMutation = useAdminMutation();
  const cancelMutation = useAdminMutation();
  // Id of the session whose change drawer is open and the mutation that saves the change.
  const [changeId, setChangeId] = useState(null);
  const changeMutation = useAdminMutation();
  const changeTarget = rows.find((item) => item.id === changeId) ?? null;

  // Send one status with a single request and replace the row by the answer; a refusal shows the sentence of the backend and the list reloads quietly.
  const sendStatus = async (mutation, session, status, successMessage) => {
    const result = await mutation.run(() => setCoachSessionStatus(session.id, status));
    if (!result.ok) {
      if (result.error) {
        show('error', result.error);
        list.refresh();
      }
      return false;
    }
    setRows((current) => current.map((item) => (item.id === result.value.id ? result.value : item)));
    show('success', successMessage);
    list.refresh();
    return true;
  };

  // Mark a session as completed or as a no-show at once.
  const complete = (session) => sendStatus(rowMutation, session, 'completed', messages.completed);
  const markNoShow = (session) => sendStatus(rowMutation, session, 'no_show', messages.noShow);

  // Open the cancel question.
  const requestCancel = (session) => {
    cancelMutation.reset();
    setCancelId(session.id);
  };
  // Close the cancel question.
  const dismissCancel = () => {
    cancelMutation.reset();
    setCancelId(null);
  };
  // Cancel the session once; the question closes whatever the answer is.
  const confirmCancel = async (session) => {
    await sendStatus(cancelMutation, session, 'cancelled', messages.cancelled);
    setCancelId(null);
  };

  // Open the change drawer of a session and forget the refusal of an earlier change.
  const requestChange = (session) => {
    changeMutation.reset();
    setChangeId(session.id);
  };
  // Close the change drawer without a request.
  const dismissChange = () => {
    changeMutation.reset();
    setChangeId(null);
  };
  // Send the change with one request; the row is replaced by the answer and the drawer closes.
  const saveChange = async (session, { body, mode, delay }) => {
    const result = await changeMutation.run(() => changeCoachSession({ id: session.id, body }));
    if (!result.ok) return;
    setRows((current) => current.map((item) => (item.id === result.value.id ? result.value : item)));
    setChangeId(null);
    show('success', changed[mode](delay));
    list.refresh();
  };

  // Number of day filters that are set, and a way to clear them.
  const dateFilterCount = [from, to].filter(Boolean).length;
  const clearDates = () => {
    setFrom('');
    setTo('');
  };

  return {
    tab,
    setTab,
    query,
    setQuery,
    status,
    setStatus,
    from,
    setFrom,
    to,
    setTo,
    rangeInvalid,
    dateFilterCount,
    clearDates,
    filtered: search !== '' || status !== '' || sentFrom !== '' || sentTo !== '',
    rows,
    visible,
    total: rows.length,
    page: currentPage,
    setPage,
    pageCount,
    loading: list.loading,
    error: list.error,
    reload: list.reload,
    notice,
    rowBusy: rowMutation.busy,
    cancelId,
    cancelBusy: cancelMutation.busy,
    complete,
    markNoShow,
    requestCancel,
    dismissCancel,
    confirmCancel,
    changeTarget,
    changeBusy: changeMutation.busy,
    changeError: changeMutation.error,
    changeFieldErrors: changeMutation.fieldErrors,
    requestChange,
    dismissChange,
    saveChange,
  };
}
