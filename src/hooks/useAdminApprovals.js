// Import React helpers.
import { useCallback, useState } from 'react';
// Import the API calls, the texts and the shared hooks.
import { approveApproval, getApprovalCounts, getApprovals, rejectApproval } from '../api/adminApprovals.api';
import { notifyApprovalsChanged } from '../utils/approvalsEvents';
import { adminApprovalsText } from '../data/admin/approvals';
import { useActionNotice } from './useActionNotice';
import { useAdminMutation } from './useAdminMutation';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';
import { t as tr } from '../i18n/translate';

// Delay of the search in milliseconds.
const SEARCH_DELAY_MS = 300;
// Texts of the messages after a decision.
const { messages } = adminApprovalsText;

// Own the approvals page: the state tab, the search, the type and request filters, the server page, the open request and the approve and reject actions.
// The backend applies every filter, so the list always shows the page the backend returned.
export function useAdminApprovals() {
  const [status, setStatus] = useState('pending');
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query, SEARCH_DELAY_MS);
  const [type, setType] = useState('');
  const [kind, setKind] = useState('');
  const [page, setPage] = useState(1);
  // Request that is open in the drawer.
  const [selected, setSelected] = useState(null);

  // The page returns to the first one whenever the state, the search or a filter changes.
  const pageKey = `${status}|${search}|${type}|${kind}`;
  const [lastKey, setLastKey] = useState(pageKey);
  if (pageKey !== lastKey) {
    setLastKey(pageKey);
    setPage(1);
  }

  const list = useRefreshableResource(getApprovals, { status, type, kind, q: search, page: pageKey === lastKey ? page : 1 });
  const counts = useRefreshableResource(getApprovalCounts);
  // The types of the filter are kept while a new answer is on its way, so the dropdown never empties.
  const [knownTypes, setKnownTypes] = useState([]);
  const answerTypes = list.data?.types ?? [];
  if (answerTypes.length > 0 && answerTypes.length !== knownTypes.length) setKnownTypes(answerTypes);

  const mutation = useAdminMutation();
  const { notice, show } = useActionNotice();

  // Approve or reject the open request; on success the drawer closes, the lists reload and the sidebar badge is refreshed.
  const decide = useCallback(
    async ({ decision, id, payload, note }) => {
      // A note usually explains a rejection: make sure "Approve" with a note is meant.
      if (decision === 'approve' && String(note ?? '').trim()
        && !window.confirm(tr('You wrote a note. Approve anyway? To refuse this request with your note, press Reject instead.'))) return false;
      const result = await mutation.run(() => (decision === 'approve' ? approveApproval({ id, payload, note }) : rejectApproval({ id, note })));
      if (!result.ok) return false;
      setSelected(null);
      show('success', decision === 'approve' ? messages.approved : messages.rejected);
      list.refresh();
      counts.refresh();
      notifyApprovalsChanged();
      return true;
    },
    [mutation, show, list, counts],
  );

  return {
    status,
    setStatus,
    query,
    setQuery,
    type,
    setType,
    kind,
    setKind,
    types: knownTypes,
    filtering: search.trim() !== '' || type !== '' || kind !== '',
    page: list.data?.page ?? page,
    setPage,
    pageCount: list.data?.pages ?? 1,
    total: list.data?.count ?? 0,
    items: list.data?.items ?? [],
    coursesWaiting: list.data?.coursesWaiting ?? 0,
    waiting: counts.data?.total ?? 0,
    loading: list.loading,
    error: list.error,
    reload: () => {
      list.reload();
      counts.reload();
    },
    selected,
    open: setSelected,
    close: () => {
      setSelected(null);
      mutation.reset();
    },
    decide,
    busy: mutation.busy,
    decideError: mutation.error,
    decideFieldErrors: mutation.fieldErrors,
    notice,
  };
}
