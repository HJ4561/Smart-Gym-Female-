// Import React helpers.
import { useState } from 'react';
// Import the API calls, the texts and the shared hooks.
import { createAdminBodyScan, getAdminBodyScans } from '../api/adminNutrition.api';
import { getAdminMembers } from '../api/adminMembers.api';
import { adminNutritionText } from '../data/admin/nutrition';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts and options of the InBody tab.
const { picker, messages } = adminNutritionText.inbody;
// Delay in milliseconds between the last key press in the member search and the request.
const SEARCH_DELAY = 400;

// Find the members that match a search text; a text that is too short sends no request and finds nobody.
async function findMembers({ search, signal }) {
  if (!search || search.length < picker.minLength) return [];
  const answer = await getAdminMembers({ search, signal });
  return answer.members.slice(0, picker.maxMatches).map((member) => ({ id: member.id, name: member.fullName, email: member.email }));
}

// Load the scans of a member; while nobody is chosen the list is empty and no request is sent.
async function loadScans({ memberId, signal }) {
  if (memberId === null || memberId === undefined) return [];
  return getAdminBodyScans({ memberId, signal });
}

// Own the InBody tab: the member search, the chosen member, the scans of that member, the scan form and the notices.
// The chosen member is remembered while the page is open.
export function useBodyScans() {
  // The typed search text; the search is sent after the delay.
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);
  // The chosen member ({ id, name, email }) or null.
  const [member, setMember] = useState(null);

  // Find members while a search text is typed, and load the scans once a member is chosen.
  const matches = useRefreshableResource(findMembers, { search });
  const scans = useRefreshableResource(loadScans, { memberId: member?.id ?? null });

  // The scan form and the result message of the last action.
  const [formOpen, setFormOpen] = useState(false);
  const { notice, show } = useActionNotice();
  const mutation = useAdminMutation();

  // Choose a member, for example from the search result or from a plan row; the search text and an open form are cleared.
  const selectMember = (chosen) => {
    mutation.reset();
    setFormOpen(false);
    setQuery('');
    setMember({ id: chosen.id, name: chosen.name, email: chosen.email ?? '' });
  };
  // Go back to the member search.
  const changeMember = () => {
    mutation.reset();
    setFormOpen(false);
    setMember(null);
  };
  // Open the scan form.
  const openForm = () => {
    mutation.reset();
    setFormOpen(true);
  };
  // Close the scan form without saving.
  const closeForm = () => {
    mutation.reset();
    setFormOpen(false);
  };

  // Record a scan: the list reloads quietly, the form closes and the notice says the scan was recorded.
  const saveScan = async ({ values }) => {
    if (!member) return;
    const result = await mutation.run(() => createAdminBodyScan({ memberId: member.id, values }));
    if (!result.ok) return;
    scans.refresh();
    setFormOpen(false);
    show('success', messages.recorded(member));
  };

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
    scans: scans.data ?? [],
    scansLoading: scans.loading,
    scansError: scans.error,
    reloadScans: scans.reload,
    notice,
    formOpen,
    formBusy: mutation.busy,
    formError: mutation.error,
    formFieldErrors: mutation.fieldErrors,
    openForm,
    closeForm,
    saveScan,
  };
}
