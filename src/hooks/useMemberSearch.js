// Import React helpers.
import { useState } from 'react';
// Import the API call, the texts and the shared hooks.
import { getAdminMembers } from '../api/adminMembers.api';
import { adminNutritionText } from '../data/admin/nutrition';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Limits of the member search.
const { memberSearch } = adminNutritionText.create;
// Delay in milliseconds between the last key press in the search field and the request.
const SEARCH_DELAY = 400;

// Find the members that match a search text; a text that is too short sends no request and finds nobody.
async function findMembers({ search, signal }) {
  if (!search || search.length < memberSearch.minLength) return [];
  const answer = await getAdminMembers({ search, signal });
  return answer.members.slice(0, memberSearch.maxMatches).map((member) => ({ id: member.id, name: member.fullName, email: member.email }));
}

// Own a member search: the typed text, the matches of the text and the state of the request.
export function useMemberSearch() {
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);
  const matches = useRefreshableResource(findMembers, { search });
  // A search runs only for a text that is long enough, and its answer is settled once the text and the request agree.
  const searching = query.trim().length >= memberSearch.minLength;
  return { query, setQuery, searching, matches: matches.data ?? [], loading: matches.loading || search !== query.trim(), error: matches.error };
}
