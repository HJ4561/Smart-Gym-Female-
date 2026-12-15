// Import React helpers.
import { useState } from 'react';
// Import the API call and the shared hooks.
import { getStaffActivity } from '../api/adminStaffActivity.api';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Delay of the search in milliseconds.
const SEARCH_DELAY_MS = 300;

// Own the staff activity page: the search, the person, role, area and day filters, and the server page of the log.
// The people and areas of the filters are kept while a new answer is on its way, so the dropdowns never empty.
export function useAdminStaffActivity() {
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query, SEARCH_DELAY_MS);
  const [actor, setActor] = useState('');
  const [role, setRole] = useState('');
  const [area, setArea] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  // A range whose first day is after its last day is not sent until it is corrected.
  const rangeInvalid = Boolean(from && to && from > to);
  const sentFrom = rangeInvalid ? '' : from;
  const sentTo = rangeInvalid ? '' : to;

  // The page returns to the first one whenever the search or a filter changes.
  const pageKey = `${search}|${actor}|${role}|${area}|${sentFrom}|${sentTo}`;
  const [lastKey, setLastKey] = useState(pageKey);
  if (pageKey !== lastKey) {
    setLastKey(pageKey);
    setPage(1);
  }

  const list = useRefreshableResource(getStaffActivity, { actor, role, area, from: sentFrom, to: sentTo, q: search, page: pageKey === lastKey ? page : 1 });
  const [people, setPeople] = useState([]);
  const [areas, setAreas] = useState([]);
  const answerPeople = list.data?.people ?? [];
  const answerAreas = list.data?.areas ?? [];
  if (answerPeople.length > 0 && answerPeople.length !== people.length) setPeople(answerPeople);
  if (answerAreas.length > 0 && answerAreas.length !== areas.length) setAreas(answerAreas);
  const dateFilterCount = (from ? 1 : 0) + (to ? 1 : 0);

  return {
    query,
    setQuery,
    actor,
    setActor,
    role,
    setRole,
    area,
    setArea,
    from,
    setFrom,
    to,
    setTo,
    rangeInvalid,
    dateFilterCount,
    clearDates: () => {
      setFrom('');
      setTo('');
    },
    people,
    areas,
    items: list.data?.items ?? [],
    total: list.data?.count ?? 0,
    page: list.data?.page ?? page,
    setPage,
    pageCount: list.data?.pages ?? 1,
    loading: list.loading,
    error: list.error,
    reload: list.reload,
  };
}
