// Import React helpers.
import { useState } from 'react';
import { useDebouncedValue } from './useDebouncedValue';
// Import the API calls, the texts and the shared hooks.
import { changeAdminTrainerSession, getAdminTrainerSessions, setAdminTrainerSessionStatus } from '../api/adminTrainerSessions.api';
import { adminTrainerSessionsText } from '../data/admin/trainerSessions';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useRefreshableResource } from './useRefreshableResource';

// Texts and options of the session list.
const { filters, messages, table } = adminTrainerSessionsText;

// Own the booked sessions: scope, trainer, browser page, the cancel question, the change drawer, the notices and the status actions.
// The hook is mounted when the sessions tab opens for the first time; "onChanged" is called after a status change so the hour cards can reload.
export function useAdminTrainerSessions({ onChanged } = {}) {
  // Selected chip and trainer; the chip decides the scope that is sent.
  const [chip, setChip] = useState('upcoming');
  const [trainer, setTrainer] = useState('');
  const scope = filters.find((filter) => filter.id === chip)?.scope ?? 'upcoming';
  // Status filter and search text; the backend applies the search after a short pause in typing.
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), 300);
  // First and last day of the session date range as YYYY-MM-DD texts; a range whose first day is after its last day is not sent until it is corrected.
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const rangeInvalid = Boolean(from && to && from > to);
  const sentFrom = rangeInvalid ? '' : from;
  const sentTo = rangeInvalid ? '' : to;

  // Load the list; a changed filter cancels the older request.
  const list = useRefreshableResource(getAdminTrainerSessions, { scope, trainer: trainer || undefined, status, q: search, from: sentFrom || undefined, to: sentTo || undefined });

  // Rows of the list; the replacement of one row after a status change is the only copy that is kept besides the resource.
  const [rows, setRows] = useState([]);
  const [source, setSource] = useState(null);
  if (list.data !== source) {
    setSource(list.data);
    setRows(list.data ?? []);
  }

  // Browser page; it returns to the first page whenever a filter or the search changes.
  const [page, setPage] = useState(1);
  const pageKey = `${chip}|${trainer}|${status}|${search}|${sentFrom}|${sentTo}`;
  const [lastPageKey, setLastPageKey] = useState(pageKey);
  if (pageKey !== lastPageKey) {
    setLastPageKey(pageKey);
    setPage(1);
  }
  const pageCount = Math.max(1, Math.ceil(rows.length / table.pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * table.pageSize;
  const visible = rows.slice(firstIndex, firstIndex + table.pageSize);

  // Id of the session that waits for the cancel question and the result message of the last action.
  const [cancelId, setCancelId] = useState(null);
  const { notice, show } = useActionNotice();
  const rowMutation = useAdminMutation();
  const cancelMutation = useAdminMutation();
  // Id of the session whose change drawer is open and the mutation that saves the change.
  const [changeId, setChangeId] = useState(null);
  const changeMutation = useAdminMutation();
  const changeTarget = rows.find((item) => item.id === changeId) ?? null;

  // Send one status with a single request and replace the row by the answer; a refusal shows as the notice and the list reloads quietly.
  const sendStatus = async (mutation, session, status, successMessage) => {
    const result = await mutation.run(() => setAdminTrainerSessionStatus({ id: session.id, status }));
    if (!result.ok) {
      if (result.error) {
        show('error', result.error);
        list.refresh();
      }
      return false;
    }
    setRows((current) => current.map((item) => (item.id === result.value.id ? result.value : item)));
    show('success', successMessage);
    onChanged?.();
    return true;
  };

  // Mark a session as completed or as a no show at once.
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
  // Send the change with one request; the row is replaced by the answer, the drawer closes and the hour cards reload.
  const saveChange = async (session, { body, mode, delay }) => {
    const result = await changeMutation.run(() => changeAdminTrainerSession({ id: session.id, body }));
    if (!result.ok) return;
    setRows((current) => current.map((item) => (item.id === result.value.id ? result.value : item)));
    setChangeId(null);
    show('success', messages.changed[mode](delay));
    onChanged?.();
  };

  // Number of day filters that are set, and a way to clear them.
  const dateFilterCount = [from, to].filter(Boolean).length;
  const clearDates = () => {
    setFrom('');
    setTo('');
  };

  return {
    chip,
    setChip,
    trainer,
    setTrainer,
    status,
    setStatus,
    query,
    setQuery,
    from,
    setFrom,
    to,
    setTo,
    rangeInvalid,
    dateFilterCount,
    clearDates,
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
