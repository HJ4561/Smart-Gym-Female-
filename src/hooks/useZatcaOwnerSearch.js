// Import React helpers.
import { useState } from 'react';
// Import the API call, the texts and the shared hooks.
import { getAdminMembers } from '../api/adminMembers.api';
import { adminZatcaText } from '../data/admin/zatca';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Rules of the search: the shortest text that is searched and the number of members that are listed.
const { minLength, maxMatches } = adminZatcaText.companies.picker;
// Delay in milliseconds between the last key press and the request.
const SEARCH_DELAY = 300;

// Find the members that match a search text; a text that is too short sends no request and finds nobody.
async function findMembers({ search, signal }) {
  if (!search || search.length < minLength) return [];
  const answer = await getAdminMembers({ search, signal });
  return answer.members.slice(0, maxMatches).map((member) => ({ id: member.id, name: member.fullName, email: member.email }));
}

// Own the member search of the company form. An answer that arrives after a newer search was started is ignored by the loader.
export function useZatcaOwnerSearch() {
  // The typed text; the request is sent after the delay.
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);
  const matches = useRefreshableResource(findMembers, { search });
  const searching = query.trim().length >= minLength;

  return {
    query,
    setQuery,
    searching,
    // True once the delay has passed and the answer of the last search is on screen.
    settled: searching && query.trim() === search && !matches.loading && !matches.error,
    matches: matches.data ?? [],
    loading: matches.loading,
    error: matches.error,
  };
}
