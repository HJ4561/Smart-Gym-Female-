// Import React helpers.
import { useState } from 'react';
// Import the API calls, the texts and the shared hooks.
import { getAdminMemberMeals } from '../api/adminNutrition.api';
import { getAdminMembers } from '../api/adminMembers.api';
import { adminNutritionText } from '../data/admin/nutrition';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts and options of the member search and of the meals tab.
const { picker } = adminNutritionText.inbody;
const { defaultDays } = adminNutritionText.meals;
// Delay in milliseconds between the last key press in the member search and the request.
const SEARCH_DELAY = 400;

// Find the members that match a search text; a text that is too short sends no request and finds nobody.
async function findMembers({ search, signal }) {
  if (!search || search.length < picker.minLength) return [];
  const answer = await getAdminMembers({ search, signal });
  return answer.members.slice(0, picker.maxMatches).map((member) => ({ id: member.id, name: member.fullName, email: member.email }));
}

// Load the meals of a member for a number of days; while nobody is chosen the list is empty and no request is sent.
async function loadMeals({ memberId, days, signal }) {
  if (memberId === null || memberId === undefined) return [];
  return getAdminMemberMeals({ memberId, days, signal });
}

// Own the Meals tab: the member search, the chosen member, the number of days and the daily meals of that member.
// It offers the same member picker contract as the InBody tab, so the shared picker works with it unchanged.
export function useMemberMeals() {
  // The typed search text; the search is sent after the delay.
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);
  // The chosen member ({ id, name, email }) or null, and the number of days that are shown.
  const [member, setMember] = useState(null);
  const [days, setDays] = useState(defaultDays);

  // Find members while a search text is typed, and load the meals once a member is chosen.
  const matches = useRefreshableResource(findMembers, { search });
  const meals = useRefreshableResource(loadMeals, { memberId: member?.id ?? null, days });

  // Choose a member from the search result; the search text is cleared.
  const selectMember = (chosen) => {
    setQuery('');
    setMember({ id: chosen.id, name: chosen.name, email: chosen.email ?? '' });
  };
  // Go back to the member search.
  const changeMember = () => setMember(null);

  // The search only counts while it is long enough to have been sent.
  const searching = query.trim().length >= picker.minLength;

  return {
    query,
    setQuery,
    searching,
    searchSettled: search === query.trim(),
    matches: searching ? (matches.data ?? []) : [],
    matchesLoading: searching && matches.loading,
    matchesError: searching ? matches.error : null,
    member,
    selectMember,
    changeMember,
    days,
    setDays,
    meals: meals.data ?? [],
    mealsLoading: meals.loading,
    mealsError: meals.error,
    reloadMeals: meals.reload,
  };
}
