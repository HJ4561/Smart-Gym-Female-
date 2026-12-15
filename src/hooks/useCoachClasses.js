// Import React helpers.
import { useState } from 'react';
// Import the API calls, the texts and the shared hooks.
import { createCoachClassPost, deleteCoachClassPost, getCoachClasses } from '../api/coachClasses.api';
import { COACH_CLASS_SCOPES } from '../utils/buildCoachClassModel';
import { buildChoiceOptions } from '../utils/buildAdminClassModel';
import { coachClassesText } from '../data/coach/classes';
import { useActionNotice } from './useActionNotice';
import { useAdminMutation } from './useAdminMutation';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Delay in milliseconds between the last key press and the search request.
const SEARCH_DELAY_MS = 300;

// Own the classes page of the coach: the scope, the search text, the classes the backend returns for them, the id of the open row,
// the side panel that sends a message or a video, and the two-step removal of a post.
export function useCoachClasses() {
  const { notices } = coachClassesText;
  const [scope, setScopeState] = useState(COACH_CLASS_SCOPES[0].id);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const searchText = useDebouncedValue(query, SEARCH_DELAY_MS);
  // The backend filters by scope, search text and category; a quiet refresh follows every change.
  const list = useRefreshableResource(getCoachClasses, { scope, q: searchText, category });
  const [openId, setOpenId] = useState(null);
  // Target of the open side panel ({ classId, className, date }) and of the open remove question ({ classId, postId }).
  const [composer, setComposer] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);
  const { notice, show } = useActionNotice();
  const sendMutation = useAdminMutation();
  const removeMutation = useAdminMutation();
  const classes = list.data ?? [];

  // Categories seen in any answer so far, so the options stay complete while a filter narrows the list.
  const [knownCategories, setKnownCategories] = useState([]);
  const [categorySource, setCategorySource] = useState(null);
  if (list.data && list.data !== categorySource) {
    setCategorySource(list.data);
    const fresh = list.data.map((model) => model.item).filter((item) => item.category && !knownCategories.some((known) => known.category === item.category));
    if (fresh.length > 0) setKnownCategories([...knownCategories, ...fresh.map((item) => ({ category: item.category, categoryLabel: item.categoryLabel }))]);
  }
  const categoryOptions = [
    { value: '', label: coachClassesText.filters.category.allLabel },
    ...buildChoiceOptions(knownCategories, { valueKey: 'category', labelKey: 'categoryLabel', defaults: category ? [category] : [] }),
  ];

  // Open a closed row or close the open one.
  const toggle = (id) => setOpenId((current) => (current === id ? null : id));
  // Switch the scope; the open row and the open questions belong to the old list, so they close.
  const setScope = (next) => {
    setScopeState(next);
    setOpenId(null);
    setRemoveTarget(null);
  };

  // Open the side panel for a class: a date sends for that day, an empty date sends for every week.
  const openComposer = (classId, date = '') => {
    const entry = classes.find((model) => model.item.id === classId);
    sendMutation.reset();
    setRemoveTarget(null);
    setComposer({ classId, className: entry?.item.name ?? '', date });
  };
  // Close the side panel without sending.
  const closeComposer = () => {
    sendMutation.reset();
    setComposer(null);
  };
  // Send the message or the video; the panel closes and the list refreshes once the backend accepts it.
  const send = async ({ values }) => {
    if (!composer) return;
    const result = await sendMutation.run(() => createCoachClassPost(composer.classId, values, composer.date));
    if (!result.ok) return;
    setComposer(null);
    list.refresh();
    show('success', result.value.detail || (values.kind === 'video' ? notices.videoSent : notices.messageSent));
  };

  // Ask to remove a post; any other open question closes.
  const askRemove = (classId, post) => {
    removeMutation.reset();
    setRemoveTarget({ classId, postId: post.id });
  };
  const cancelRemove = () => {
    removeMutation.reset();
    setRemoveTarget(null);
  };
  // Remove the post once; a refusal stays inside the question.
  const confirmRemove = async () => {
    if (!removeTarget) return;
    const result = await removeMutation.run(() => deleteCoachClassPost(removeTarget.classId, removeTarget.postId));
    if (!result.ok) return;
    setRemoveTarget(null);
    list.refresh();
    show('success', notices.removed);
  };

  return {
    scope,
    setScope,
    query,
    setQuery,
    category,
    setCategory,
    categoryOptions,
    searching: searchText.trim() !== '' || category !== '',
    classes,
    openId,
    toggle,
    loading: list.loading,
    error: list.error,
    reload: list.reload,
    notice,
    composer,
    openComposer,
    closeComposer,
    send,
    sending: sendMutation.busy,
    sendError: sendMutation.error,
    sendFieldErrors: sendMutation.fieldErrors,
    remove: {
      step: removeTarget ? { ...removeTarget, busy: removeMutation.busy, error: removeMutation.error || Object.values(removeMutation.fieldErrors).filter(Boolean).join(' ') } : null,
      ask: askRemove,
      confirm: confirmRemove,
      cancel: cancelRemove,
    },
  };
}
