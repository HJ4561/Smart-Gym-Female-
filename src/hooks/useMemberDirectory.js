// Import React helpers and the router hook that keeps the search text in the address.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
// Import the API calls, hooks, texts and helpers.
import { getAdminMembers, getAdminMemberStats, runAdminBulkAction } from '../api/adminMembers.api';
import { ApiError } from '../api/httpClient';
import { adminMembersText } from '../data/admin/members';
import { useDebouncedValue } from './useDebouncedValue';
import { useMemberActions } from './useMemberActions';
import { useRefreshableResource } from './useRefreshableResource';
import { buildCsv, downloadTextFile } from '../utils/downloadCsv';
import { humanizeStatus } from '../utils/buildMemberModel';
import { formatCalendarDate } from '../utils/formatTimeRemaining';
import { buildAdminMemberLookupPath } from '../constants/routes';
import { t as tr } from '../i18n/translate';

// Texts and options of the directory.
const { export: exportText, notices, statuses, table } = adminMembersText;
// Time in milliseconds that the search text must stay unchanged before it is sent.
const SEARCH_DELAY_MS = 400;
// Notice that shows nothing.
const NO_NOTICE = { status: 'idle', message: '', details: [] };

// Own everything the member directory needs: the server paged list, the statistics, the chip, the search text, the selection, the open panel and the actions.
// The front desk reads the directory without changing it: "readOnly" removes the selection and every action, and "lookupPathBuilder" names the page the member file links to (or returns an empty text for no link).
export function useMemberDirectory({ readOnly = false, lookupPathBuilder = buildAdminMemberLookupPath } = {}) {
  // The search text lives in the address, so the top bar search can fill it from any page.
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  // Selected status chip and page number, starting at 1.
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  // Result of the list request; the rows stay on screen while a new page or a reload is on its way.
  const [list, setList] = useState({ data: null, error: null, loading: true });
  // Counter that is increased to load the list again, and the scope of the last request.
  const [reloadTick, setReloadTick] = useState(0);
  const scopeRef = useRef('');
  // Statistics for the chips and the header.
  const stats = useRefreshableResource(getAdminMemberStats);
  // Identifiers of the selected members, the open row panel ({ id, kind }), the open bulk form and the result message.
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [panel, setPanel] = useState(null);
  const [bulkKind, setBulkKind] = useState('');
  const [bulkState, setBulkState] = useState({ busy: false, error: '', fieldErrors: {} });
  const [notice, setNotice] = useState(NO_NOTICE);

  // Return to the first page, clear the selection and close the panels whenever the chip or the search text changes.
  const scopeKey = `${status}|${search}`;
  const [lastScopeKey, setLastScopeKey] = useState(scopeKey);
  if (scopeKey !== lastScopeKey) {
    setLastScopeKey(scopeKey);
    setPage(1);
    setSelectedIds(new Set());
    setPanel(null);
    setBulkKind('');
  }

  // Load the list; a change of chip or search shows the loading state, a page change or a reload keeps the old rows until the new ones arrive.
  useEffect(() => {
    const controller = new AbortController();
    const scope = `${status}|${search}`;
    const quiet = scopeRef.current === scope;
    scopeRef.current = scope;
    if (!quiet) setList({ data: null, error: null, loading: true });
    getAdminMembers({ status, search, page, signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setList({ data, error: null, loading: false });
      })
      .catch((error) => {
        if (controller.signal.aborted || error?.name === 'AbortError') return;
        // A page that no longer exists sends the list back to the first page.
        if (error instanceof ApiError && error.status === 404 && page > 1) {
          setPage(1);
          return;
        }
        // A failed quiet reload keeps the rows that are already shown.
        setList((current) => (quiet && current.data ? current : { data: null, error, loading: false }));
      });
    return () => controller.abort();
  }, [status, search, page, reloadTick]);

  // Load the list again quietly.
  const refreshList = useCallback(() => setReloadTick((value) => value + 1), []);
  // Load the list again from the loading state, behind the retry button.
  const reloadList = useCallback(() => {
    scopeRef.current = '';
    setReloadTick((value) => value + 1);
  }, []);

  // Rows of the page.
  const rows = list.data?.members ?? [];
  const count = list.data?.count ?? 0;
  const pageCount = Math.max(1, Math.ceil(count / table.pageSize));
  const firstIndex = (page - 1) * table.pageSize;

  // Chip numbers: the total for "All" and one number per status, taken from the statistics.
  const counts = useMemo(() => (stats.data ? { all: stats.data.total, ...stats.data } : null), [stats.data]);

  // Member of the open row panel; the action hook works on this member.
  const panelMember = useMemo(() => (panel ? rows.find((row) => row.id === panel.id) ?? null : null), [panel, rows]);

  // Replace one row with the row that the backend returned.
  const replaceRow = (row) => setList((current) => (current.data ? { ...current, data: { ...current.data, members: current.data.members.map((item) => (item.id === row.id ? row : item)) } } : current));

  // Report the result of a successful member action, update the row and reload the numbers quietly.
  const handleSuccess = ({ kind, member, values, row, result }) => {
    if (row) replaceRow(row);
    else refreshList();
    // A deleted member leaves the selection.
    if (kind === 'delete') setSelectedIds((current) => new Set([...current].filter((id) => id !== member.id)));
    stats.refresh();
    setPanel(null);
    setNotice({ status: 'success', message: notices[kind]({ member, values, result }), details: [] });
  };
  const actions = useMemberActions(panelMember, { onSuccess: handleSuccess });

  // Change the search text; an empty text removes the parameter from the address.
  const changeQuery = (value) => setSearchParams(value ? { q: value } : {}, { replace: true });
  // Select another chip.
  const changeStatus = (value) => setStatus(value);
  // Open another page and clear the selection, which belongs to one page.
  const changePage = (value) => {
    setPage(value);
    setSelectedIds(new Set());
    setPanel(null);
    setBulkKind('');
  };

  // Open the panel of a row; a second press on the same action closes it.
  const togglePanel = (id, kind) => {
    actions.reset();
    setPanel((current) => (current && current.id === id && current.kind === kind ? null : { id, kind }));
  };
  const closePanel = () => {
    actions.reset();
    setPanel(null);
  };

  // Select or unselect one member.
  const toggleSelected = (id) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  // Select every member of the page, or clear the selection when all of them are selected.
  const allVisibleSelected = rows.length > 0 && rows.every((row) => selectedIds.has(row.id));
  const toggleAllVisible = () => setSelectedIds(allVisibleSelected ? new Set() : new Set(rows.map((row) => row.id)));

  // Build the CSV of the selected rows in the browser; no request is sent.
  const exportSelected = () => {
    const selected = rows.filter((row) => selectedIds.has(row.id));
    const csvRows = selected.map((row) => [row.fullName, row.email, row.phone, row.iqama, row.plan ?? '', statuses[row.status]?.label ?? humanizeStatus(row.status), row.expiryDate ? formatCalendarDate(row.expiryDate) : '']);
    downloadTextFile(exportText.fileName, buildCsv(exportText.header, csvRows));
    setNotice({ status: 'success', message: notices.exported(selected.length), details: [] });
  };

  // Choose a bulk action: export runs at once, message and freeze open their form.
  const chooseBulk = (kind) => {
    if (kind === 'export') {
      exportSelected();
      return;
    }
    setBulkState({ busy: false, error: '', fieldErrors: {} });
    setBulkKind((current) => (current === kind ? '' : kind));
  };
  const closeBulk = () => setBulkKind('');

  // Send a bulk message or freeze for the selected members.
  const bulkRunning = useRef(false);
  const runBulk = async (values) => {
    if (bulkRunning.current || !bulkKind) return false;
    bulkRunning.current = true;
    setBulkState({ busy: true, error: '', fieldErrors: {} });
    try {
      const result = await runAdminBulkAction({ action: bulkKind, ids: [...selectedIds], values });
      setBulkState({ busy: false, error: '', fieldErrors: {} });
      setSelectedIds(new Set());
      setBulkKind('');
      setNotice({ status: 'success', message: result.detail || notices.bulkDone, details: result.errors });
      refreshList();
      stats.refresh();
      return true;
    } catch (error) {
      if (error?.name === 'AbortError') return false;
      const fieldErrors = error instanceof ApiError ? Object.fromEntries(Object.entries(error.fieldErrors ?? {}).map(([field, messages]) => [field, Array.isArray(messages) ? String(messages[0] ?? '') : String(messages ?? '')])) : {};
      setBulkState({ busy: false, error: error instanceof ApiError ? error.detail || (Object.keys(fieldErrors).length ? '' : error.message) : tr('The request could not be completed.'), fieldErrors });
      return false;
    } finally {
      bulkRunning.current = false;
    }
  };

  // Expose the state, the result and the actions.
  return {
    readOnly,
    lookupPathBuilder,
    query,
    changeQuery,
    status,
    changeStatus,
    counts,
    stats: stats.data,
    rows,
    count,
    loading: list.loading,
    error: list.error,
    reload: reloadList,
    firstIndex,
    page,
    pageCount,
    hasNext: list.data?.hasNext ?? false,
    changePage,
    selectedIds,
    toggleSelected,
    allVisibleSelected,
    toggleAllVisible,
    panel,
    togglePanel,
    closePanel,
    actions,
    bulkKind,
    bulkState,
    chooseBulk,
    closeBulk,
    runBulk,
    notice,
  };
}
