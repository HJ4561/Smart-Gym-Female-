// Import React helpers.
import { useMemo, useRef, useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { deleteInboxMessage, getInboxMessages, setInboxMessageStatus } from '../api/adminInbox.api';
import { buildInboxSummary } from '../utils/buildInboxMessageModel';
import { describeApiError } from '../utils/describeApiError';
import { humanizeCode } from '../utils/humanizeCode';
import { adminInboxText } from '../data/admin/inbox';
import { adminSharedText } from '../data/admin/adminShared';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts and options of the inbox.
const { tabs, messages: texts } = adminInboxText;
// Quiet time in milliseconds after the last key press before the search is sent.
const SEARCH_DELAY_MS = 350;

// Pick the sentence that explains a refused request: the sentence of the backend, the messages of its fields, or a generic text.
const refusalOf = (result) => result.error || Object.values(result.fieldErrors ?? {}).filter(Boolean).join(' ') || adminSharedText.fallbackError;

// Own the inbox: the open tab, search and sorting, the open message, reading, archiving, deleting and the result messages.
// The list is never copied: every write is followed by a quiet reload, which is the only way the list changes.
// The front desk reads and sorts the messages but may not delete them: "canDelete" is passed on to the components that draw the delete button.
export function useWebsiteInbox({ canDelete = true } = {}) {
  // Open tab, search text, sort order and topic; an empty text means "no filter".
  const [tabId, setTabId] = useState('new');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');
  const [topic, setTopic] = useState('');
  // First and last day of the date range filter as YYYY-MM-DD texts; an empty text leaves that side open.
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  // A range that starts after it ends is not sent until it is corrected; the toolbar explains it.
  const rangeInvalid = Boolean(from && to && from > to);
  const sentFrom = rangeInvalid ? '' : from;
  const sentTo = rangeInvalid ? '' : to;
  const status = tabs.find((tab) => tab.id === tabId)?.status ?? '';

  // Load the messages with their counts; a changed tab or filter cancels the older request and a quiet reload keeps the old list on screen.
  const resource = useRefreshableResource(getInboxMessages, { q: search || undefined, status: status || undefined, topic: topic || undefined, from: sentFrom || undefined, to: sentTo || undefined });
  // The last answer, kept while a newer request is on its way so the tiles and the toolbar stay on screen.
  const [snapshot, setSnapshot] = useState(null);
  if (resource.data && resource.data !== snapshot) setSnapshot(resource.data);
  const messages = useMemo(() => snapshot?.messages ?? [], [snapshot]);
  // Every topic that a loaded list has held, which the options of the topic filter are built from.
  const [seenTopics, setSeenTopics] = useState([]);
  const known = messages.map((message) => message.topicCode).filter(Boolean);
  if (known.some((code) => !seenTopics.includes(code))) setSeenTopics((current) => [...new Set([...current, ...known])]);
  const topicOptions = useMemo(() => seenTopics.map((code) => ({ value: code, label: humanizeCode(code) })), [seenTopics]);
  // Id of the open message: undefined means "the newest unread message", null means "none".
  const [selectedId, setSelectedId] = useState(undefined);
  const [phoneView, setPhoneView] = useState('list');
  // Id of the message that waits for a delete confirmation.
  const [confirmId, setConfirmId] = useState(null);
  // True while "Mark all as read" sends its requests one after another.
  const [batching, setBatching] = useState(false);
  const batchingRef = useRef(false);
  // Ids that were already marked as read, so opening a message twice sends one request.
  const markedRef = useRef(new Set());
  // Result message of the last action and the mutation that runs every write once at a time.
  const { notice, show } = useActionNotice();
  const mutation = useAdminMutation();

  // Number of messages on every tab; the backend counts every status, and the "All" tab holds the sum.
  const counts = useMemo(() => {
    const perStatus = snapshot?.counts ?? {};
    const total = tabs.reduce((sum, tab) => (tab.status ? sum + (Number(perStatus[tab.status]) || 0) : sum), 0);
    return Object.fromEntries(tabs.map((tab) => [tab.id, tab.status ? Number(perStatus[tab.status]) || 0 : total]));
  }, [snapshot]);

  // Figures of the statistic tiles; the day of "today" follows the gym clock.
  const summary = useMemo(() => buildInboxSummary(snapshot?.counts, messages, new Date()), [snapshot, messages]);

  // Messages that the backend returned for the open tab and the filters, sorted by the moment they arrived.
  const visible = useMemo(() => {
    const time = (message) => new Date(message.createdAt).getTime() || 0;
    return [...messages].sort((a, b) => (sort === 'newest' ? time(b) - time(a) : time(a) - time(b)));
  }, [messages, sort]);

  // The open message: the chosen one while it exists, otherwise the newest unread one at the start or the first message of the list.
  const newestUnread = useMemo(() => messages.filter((message) => message.status === 'new').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] ?? null, [messages]);
  let selected = null;
  if (selectedId === undefined) selected = newestUnread;
  else if (selectedId !== null) selected = messages.find((message) => message.id === selectedId) ?? visible[0] ?? null;

  // Change the open tab; the open message stays open.
  const changeTab = (id) => {
    setTabId(id);
    setConfirmId(null);
  };

  // Change the status of a message once, then reload quietly.
  const markRead = async (message) => {
    if (markedRef.current.has(message.id)) return;
    markedRef.current.add(message.id);
    try {
      await setInboxMessageStatus({ id: message.id, status: 'read' });
      resource.refresh();
    } catch (failure) {
      markedRef.current.delete(message.id);
      if (failure?.name !== 'AbortError') show('error', describeApiError(failure).error || texts.error);
    }
  };

  // Open a message; a new one is marked as read.
  const open = (message) => {
    setSelectedId(message.id);
    setPhoneView('detail');
    setConfirmId(null);
    if (message.status === 'new') markRead(message);
  };

  // Show the list again on a phone.
  const backToList = () => setPhoneView('list');

  // Mark every new message as read, one request after another; the first refusal stops the run.
  const markAllRead = async () => {
    const targets = messages.filter((message) => message.status === 'new');
    if (targets.length === 0) {
      show('info', texts.nothingToMark);
      return;
    }
    if (batchingRef.current) return;
    batchingRef.current = true;
    setBatching(true);
    let done = 0;
    let sentence = '';
    for (const message of targets) {
      const result = await mutation.run(() => setInboxMessageStatus({ id: message.id, status: 'read' }));
      if (!result.ok) {
        sentence = refusalOf(result);
        break;
      }
      markedRef.current.add(message.id);
      done += 1;
    }
    batchingRef.current = false;
    setBatching(false);
    resource.refresh();
    if (sentence) show('error', texts.allReadStopped(done, sentence));
    else show('success', texts.allRead(done));
  };

  // Move a message to the archive, or back to the inbox as a read message.
  const toggleArchive = async (message) => {
    const archiving = message.status !== 'archived';
    const result = await mutation.run(() => setInboxMessageStatus({ id: message.id, status: archiving ? 'archived' : 'read' }));
    if (!result.ok) {
      show('error', refusalOf(result));
      return;
    }
    markedRef.current.add(message.id);
    resource.refresh();
    show('success', archiving ? texts.archived : texts.unarchived);
  };

  // Put a message back among the new ones so it waits for a reply again; it can be marked as read again when it is reopened.
  const markNew = async (message) => {
    const result = await mutation.run(() => setInboxMessageStatus({ id: message.id, status: 'new' }));
    if (!result.ok) {
      show('error', refusalOf(result));
      return;
    }
    markedRef.current.delete(message.id);
    resource.refresh();
    show('success', texts.markedNew);
  };

  // Number of date filters that are set, and a way to clear them.
  const dateFilterCount = [from, to].filter(Boolean).length;
  const clearDates = () => {
    setFrom('');
    setTo('');
  };

  // Delete a message once the confirmation was given; the next message of the list opens.
  const remove = async (message) => {
    const index = visible.findIndex((item) => item.id === message.id);
    const next = visible[index + 1] ?? visible[index - 1] ?? null;
    const result = await mutation.run(() => deleteInboxMessage({ id: message.id }));
    setConfirmId(null);
    if (!result.ok) {
      show('error', refusalOf(result));
      return;
    }
    setSelectedId(next ? next.id : null);
    if (!next) setPhoneView('list');
    resource.refresh();
    show('success', texts.deleted(message));
  };

  return {
    ready: Boolean(snapshot),
    loading: resource.loading,
    error: resource.error,
    reload: resource.reload,
    messages,
    counts,
    visible,
    summary,
    tabId,
    changeTab,
    query,
    setQuery,
    sort,
    setSort,
    from,
    setFrom,
    to,
    setTo,
    topic,
    setTopic,
    topicOptions,
    dateFilterCount,
    rangeInvalid,
    clearDates,
    selected,
    phoneView,
    backToList,
    confirmId,
    setConfirmId,
    canDelete,
    busy: mutation.busy || batching,
    notice,
    open,
    markAllRead,
    toggleArchive,
    markNew,
    remove,
    refresh: resource.refresh,
  };
}
