// Import React helpers.
import { useMemo, useState } from 'react';
// Import the shared hooks.
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';
// Import the texts that define the fixed filters and the page size.
import { notificationsText } from '../data/member/notifications';
// Import the helpers that describe categories and time.
import { readableCategory } from '../utils/buildNotificationModel';
import { getGymDateText } from '../utils/formatSessionTime';

// Number of notifications shown on one page and the filters that always exist.
const { pageSize } = notificationsText.pagination;
const { fixedFilters } = notificationsText;

// Prefix of the identifier of a category chip, so a category can never collide with the fixed chips.
const CATEGORY_PREFIX = 'category:';

// Quiet time in milliseconds after the last key press before the search is sent.
const SEARCH_DELAY_MS = 350;

// Fetcher used while no filter is set: the loaded feed already holds the unfiltered list, so no request is made.
const noRequest = async () => null;

// Tell whether every word of the search text appears in the title or the message of a notification, in any letter case.
function matchesWords(item, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = `${item.title} ${item.message}`.toLowerCase();
  return words.every((word) => haystack.includes(word));
}

// Key that groups notifications of the same category regardless of letter case.
const categoryKey = (item) => item.category.toLowerCase();

// Tell whether a notification was created on the given calendar day of the gym.
function receivedOn(item, todayText) {
  const time = Date.parse(item.createdAt);
  return !Number.isNaN(time) && getGymDateText(new Date(time)) === todayText;
}

// Own the filter, the search text, the day range and the page of the notification centre, and calculate the summary numbers.
// The summary numbers and the options of the filter always describe the loaded feed "items", which the bell shares.
// With a "loader" (the loader of the area) a set filter, search text or day range is sent to the backend and the list shows the answer; without a loader the list is narrowed in the browser only.
export function useNotificationFeed(items, { loader } = {}) {
  // Selected filter chip.
  const [selected, setSelected] = useState('all');
  // Search text typed by the member.
  const [query, setQuery] = useState('');
  // First and last day of the range, as YYYY-MM-DD; an empty text means "no limit".
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  // Page number, starting at 1.
  const [page, setPage] = useState(1);
  // Ids of notifications that were deleted from a list that came from the backend.
  const [hiddenIds, setHiddenIds] = useState([]);

  // The chips are built from the data: the fixed ones first, then one chip per category in order of first appearance.
  const filters = useMemo(() => {
    const seen = new Map();
    items.forEach((item) => {
      const key = categoryKey(item);
      if (!seen.has(key)) seen.set(key, { id: `${CATEGORY_PREFIX}${key}`, label: readableCategory(item.category) });
    });
    return [...fixedFilters, ...seen.values()];
  }, [items]);
  // A selection whose category disappeared falls back to the chip that shows everything.
  const filter = filters.some((chip) => chip.id === selected) ? selected : 'all';

  // The values that are sent to the backend; a range whose first day is after its last day is not sent until it is corrected.
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  const rangeInvalid = Boolean(from && to && from > to);
  const sentFrom = rangeInvalid ? '' : from;
  const sentTo = rangeInvalid ? '' : to;
  const category = filter.startsWith(CATEGORY_PREFIX) ? (items.find((item) => `${CATEGORY_PREFIX}${categoryKey(item)}` === filter)?.category ?? '') : '';
  const unread = filter === 'unread';
  const remoteFilters = { q: search, category, unread, from: sentFrom, to: sentTo };
  const remoteActive = Boolean(loader) && Boolean(search || category || unread || sentFrom || sentTo);
  // The answer of the backend for the set filters; a changed filter cancels the older request.
  const remote = useRefreshableResource(remoteActive ? loader : noRequest, remoteActive ? remoteFilters : {});
  // The rows that the filters are applied to: the answer of the backend while filters are sent, the loaded feed otherwise.
  const source = useMemo(() => {
    if (!remoteActive || !remote.data) return items;
    // Rows keep the read state of the loaded feed, which changes at once when a notification is read.
    const known = new Map(items.map((item) => [item.id, item]));
    return remote.data.items.filter((item) => !hiddenIds.includes(item.id)).map((item) => (known.has(item.id) ? { ...item, unread: known.get(item.id).unread } : item));
  }, [items, remote.data, remoteActive, hiddenIds]);

  // Counts shown in the summary cards and on the chips.
  const counts = useMemo(() => {
    const todayText = getGymDateText();
    return {
      all: items.length,
      unread: items.filter((item) => item.unread).length,
      // A notification needs action when it is unread and has a high priority.
      actionRequired: items.filter((item) => item.unread && item.isHigh).length,
      today: items.filter((item) => receivedOn(item, todayText)).length,
    };
  }, [items]);

  // Apply the filter chip and the search text to the list.
  const filtered = useMemo(() => {
    // Normalise the search text once.
    const needle = query.trim().toLowerCase();
    return source.filter((item) => {
      // Chips either show everything, unread items or one category.
      const matchesFilter = filter === 'all' || (filter === 'unread' ? item.unread : `${CATEGORY_PREFIX}${categoryKey(item)}` === filter);
      // Every word of the search text must appear in the title or the message.
      return matchesFilter && matchesWords(item, needle);
    });
  }, [source, filter, query]);

  // Total number of pages; there is always at least one page.
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  // Keep the page inside the valid range when the list becomes shorter.
  const currentPage = Math.min(page, pageCount);
  // Slice out the notifications of the current page.
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Changing the filter or the search always returns to the first page.
  const changeFilter = (nextFilter) => {
    setSelected(nextFilter);
    setPage(1);
  };
  const changeQuery = (nextQuery) => {
    setQuery(nextQuery);
    setPage(1);
  };
  const changeFrom = (day) => {
    setFrom(day);
    setPage(1);
  };
  const changeTo = (day) => {
    setTo(day);
    setPage(1);
  };
  const clearRange = () => {
    setFrom('');
    setTo('');
    setPage(1);
  };

  // Wrap an action of the loaded feed (read, read all) so the list of the backend loads again after the action has finished.
  const keepInSync = (action) => async (...args) => {
    await action(...args);
    if (remoteActive) remote.refresh();
  };
  // Wrap the delete action: the row leaves the list at once and the list loads again after the action has finished.
  const keepInSyncOnDelete = (action) => async (id) => {
    if (remoteActive) setHiddenIds((current) => [...current, id]);
    await action(id);
    if (remoteActive) remote.refresh();
  };

  // Expose the state and the derived values.
  const range = { from, to, invalid: rangeInvalid, count: [from, to].filter(Boolean).length, onFromChange: changeFrom, onToChange: changeTo, onClear: clearRange };
  return { filters, filter, query, counts, range, keepInSync, keepInSyncOnDelete, visible, totalFiltered: filtered.length, page: currentPage, pageCount, pageSize, setPage, changeFilter, changeQuery };
}
