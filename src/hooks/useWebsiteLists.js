// Import React helpers.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { deleteCollectionItem, getCollectionItems, getWebsiteCollections, reorderCollection, updateCollectionItem } from '../api/adminWebsiteLists.api';
import { buildCollectionItem, moveItem } from '../utils/buildWebsiteListModel';
import { adminWebsiteListsText } from '../data/admin/websiteLists';
import { adminSharedText } from '../data/admin/adminShared';
import { useAdminMutation } from './useAdminMutation';
import { useCollectionItemForm } from './useCollectionItemForm';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts of the lists.
const { messages, table, categories } = adminWebsiteListsText;

// Quiet time in milliseconds after the last key press before the search is sent.
const SEARCH_DELAY_MS = 350;

// Pick the sentence that explains a refused request: the sentence of the backend, the messages of its fields, or a generic text.
const refusalOf = (result) => result.error || Object.values(result.fieldErrors ?? {}).filter(Boolean).join(' ') || adminSharedText.fallbackError;

// Key of a request without any filter.
const EMPTY_FILTERS_KEY = JSON.stringify({ choices: {} });

// Tell whether any filter is set in the filters that a request carries.
const hasFilters = (filters) => Boolean(filters.q || filters.active || Object.keys(filters.choices).length > 0);

// Own the website lists: the open tab, the items of every visited tab, filters, the form, ordering, visibility, deleting and the result messages.
// The backend applies the search, the status and the choice filters; every visited tab also keeps its unfiltered list, which gives the counts and the real positions.
export function useWebsiteLists() {
  // Schemas of the collections; they give the tabs and are reloaded quietly after every write so the counts follow.
  const collections = useRefreshableResource(getWebsiteCollections);
  const schemas = useMemo(() => collections.data ?? [], [collections.data]);
  // Open tab; it falls back to the first collection while nothing is chosen.
  const [tabName, setTabName] = useState('');
  const schema = schemas.find((item) => item.name === tabName) ?? schemas[0] ?? null;
  const name = schema?.name ?? '';
  // Search text, status filter and choice filters of the open list; an empty value means "no filter".
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  // Chosen value of every choice field of the open list, by field name; a field that is not chosen is missing.
  const [choices, setChoices] = useState({});
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  // Fields of the open list that offer a list of choices; each one is a filter.
  const choiceFields = useMemo(() => (schema?.fields ?? []).filter((field) => field.choices.length > 0), [schema]);
  // Filters of the request: "active" is "true" for published items and "false" for drafts.
  const filters = useMemo(() => {
    const chosen = Object.fromEntries(choiceFields.map((field) => [field.name, choices[field.name]]).filter(([, value]) => value));
    return { q: search || undefined, active: status === 'published' ? 'true' : status === 'draft' ? 'false' : undefined, choices: chosen };
  }, [search, status, choices, choiceFields]);
  const filtersKey = JSON.stringify(filters);
  // The filters of the latest render, so a quiet reload from an action asks with the filters that are on screen.
  const filtersRef = useRef(filters);
  useEffect(() => {
    filtersRef.current = filters;
  });
  // Items of every visited tab as the backend sent them: { items (the filtered list), full (the list without filters), key (the filters that were asked for), loading, error }. A tab is loaded once per visit.
  const [lists, setLists] = useState({});
  const controllersRef = useRef({});
  // The item that waits for a delete confirmation and the result message.
  const [deleteId, setDeleteId] = useState(null);
  const { notice, show } = useActionNotice();
  // Mutation of the row actions, so a row action never blocks the form.
  const rowMutation = useAdminMutation();

  // Load the items of one collection with the filters on screen; a quiet load keeps the shown items and ignores a failure.
  // An answer without filters is also kept as the full list of the tab.
  const fetchItems = useCallback((collectionName, quiet) => {
    controllersRef.current[collectionName]?.abort();
    const controller = new AbortController();
    controllersRef.current[collectionName] = controller;
    const sent = filtersRef.current;
    const key = JSON.stringify(sent);
    if (!quiet) setLists((current) => ({ ...current, [collectionName]: { items: current[collectionName]?.items ?? null, full: current[collectionName]?.full ?? null, key, loading: true, error: null } }));
    getCollectionItems({ name: collectionName, ...sent, signal: controller.signal })
      .then((items) => {
        if (controller.signal.aborted) return;
        setLists((current) => ({ ...current, [collectionName]: { items, full: hasFilters(sent) ? (current[collectionName]?.full ?? null) : items, key, loading: false, error: null } }));
      })
      .catch((error) => {
        if (controller.signal.aborted || error?.name === 'AbortError') return;
        setLists((current) => (quiet && current[collectionName]?.items ? current : { ...current, [collectionName]: { items: null, full: current[collectionName]?.full ?? null, key, loading: false, error } }));
      });
  }, []);

  // Load the open tab the first time it is visited and again whenever its search or filters differ from the ones its list was asked with; a loaded tab that is opened again is not loaded again.
  const askedKey = lists[name]?.key;
  useEffect(() => {
    if (name && askedKey !== filtersKey) fetchItems(name, false);
  }, [name, filtersKey, askedKey, fetchItems]);
  useEffect(() => {
    const controllers = controllersRef.current;
    return () => Object.values(controllers).forEach((controller) => controller.abort());
  }, []);

  // One filter per choice field of the open list; the list of the categories keeps its own texts.
  const choiceFilters = useMemo(
    () =>
      choiceFields.map((field) => {
        const isCategory = field.name === 'category';
        return {
          id: field.name,
          label: isCategory ? categories.name : field.label,
          value: choices[field.name] ?? '',
          onChange: (value) => setChoices((current) => ({ ...current, [field.name]: value })),
          options: [{ value: '', label: isCategory ? categories.allLabel : categories.allOf(field.label) }, ...field.choices],
        };
      }),
    [choiceFields, choices],
  );

  const current = lists[name];
  // Items of the open tab built for its schema: the items that match the filters, and the full list that gives the counts and the positions.
  const shownItems = useMemo(() => (current?.items ?? []).map((raw) => buildCollectionItem(raw, schema)).filter(Boolean), [current, schema]);
  const items = useMemo(() => (current?.full ? current.full.map((raw) => buildCollectionItem(raw, schema)).filter(Boolean) : shownItems), [current, schema, shownItems]);

  // Apply a change to the shown list and to the full list of the open tab.
  const changeLists = (state, change) => {
    const entry = state[name] ?? { items: [], full: null };
    return { ...state, [name]: { ...entry, items: change(entry.items ?? []), full: entry.full ? change(entry.full) : entry.full, loading: false, error: null } };
  };

  // Replace or append one raw item in the cache of the open tab.
  const storeRaw = (raw, { append = false } = {}) => {
    if (!raw || typeof raw !== 'object') return;
    setLists((state) => changeLists(state, (list) => (list.some((entry) => entry.id === raw.id) ? list.map((entry) => (entry.id === raw.id ? raw : entry)) : append ? [...list, raw] : list)));
  };

  // Reload the items of the open tab and the schemas without a loading state.
  const refreshAll = () => {
    fetchItems(name, true);
    collections.refresh();
  };

  // The add and edit form of the open list.
  const itemForm = useCollectionItemForm({
    name,
    schema,
    storeRaw,
    onUploadFailed: () => {
      fetchItems(name, true);
      collections.refresh();
    },
    onSaved: ({ saved, existing }) => {
      refreshAll();
      show('success', existing ? messages.saved(titleOf(saved)) : messages.created(titleOf(saved)));
    },
    onPhotoReset: (updated) => show('success', messages.photoReset(titleOf(updated))),
  });

  // Change the open tab; the filters and any open panel start again, and a tab that was visited shows its full list again.
  const changeTab = (id) => {
    setTabName(id);
    setQuery('');
    setStatus('all');
    setChoices({});
    setLists((state) => (state[id]?.full ? { ...state, [id]: { ...state[id], items: state[id].full, key: EMPTY_FILTERS_KEY } } : state));
    setDeleteId(null);
    itemForm.closeForm();
  };

  // Number of items on every tab: the loaded count when the tab was visited, otherwise the count of the schema.
  const tabs = useMemo(() => schemas.map((item) => ({ id: item.name, label: item.label, count: lists[item.name]?.items ? (lists[item.name].full ?? lists[item.name].items).length : item.count })), [schemas, lists]);

  // Number of published and hidden items of the open list, whatever the filters are.
  const counts = useMemo(() => ({ all: items.length, published: items.filter((item) => item.active).length, draft: items.filter((item) => !item.active).length }), [items]);
  // Items that match the search and the filters; every item keeps its real position in the full list.
  const filtersActive = query.trim() !== '' || status !== 'all' || Object.values(choices).some(Boolean);
  const visible = useMemo(() => {
    const positions = new Map(items.map((item, index) => [item.id, index + 1]));
    return shownItems.map((item, index) => ({ item, position: positions.get(item.id) ?? index + 1 }));
  }, [items, shownItems]);

  // Title used in messages.
  const titleOf = (item) => item.title || table.untitled;

  // Show or hide an item on the website.
  const toggleVisible = async (item) => {
    const result = await rowMutation.run(() => updateCollectionItem({ name, id: item.id, changes: { is_active: !item.active } }));
    if (!result.ok) {
      if (result.error || result.fieldErrors) show('error', refusalOf(result));
      return;
    }
    storeRaw(result.value);
    const updated = buildCollectionItem(result.value, schema) ?? { ...item, active: !item.active };
    show('success', updated.active ? messages.shown(titleOf(item)) : messages.hidden(titleOf(item)));
  };

  // Move an item one place up (-1) or down (1) in the full list; the list is reloaded quietly afterwards.
  const move = async (item, direction) => {
    const ids = moveItem(
      items.map((entry) => entry.id),
      item.id,
      direction,
    );
    if (!ids || filtersActive) return;
    const result = await rowMutation.run(() => reorderCollection({ name, ids }));
    if (!result.ok) {
      if (result.error || result.fieldErrors) show('error', refusalOf(result));
      fetchItems(name, true);
      return;
    }
    setLists((state) =>
      changeLists(state, (list) => {
        const byId = new Map(list.map((entry) => [entry.id, entry]));
        return ids.map((id) => byId.get(id)).filter(Boolean);
      }),
    );
    fetchItems(name, true);
    show('success', messages.moved(titleOf(item), ids.indexOf(item.id) + 1));
  };

  // Ask before deleting, and delete once the question was answered.
  const askDelete = (id) => {
    rowMutation.reset();
    setDeleteId(id);
  };
  const cancelDelete = () => setDeleteId(null);
  const confirmDelete = async (item) => {
    const result = await rowMutation.run(() => deleteCollectionItem({ name, id: item.id }));
    setDeleteId(null);
    if (!result.ok) {
      if (result.error || result.fieldErrors) show('error', refusalOf(result));
      return;
    }
    setLists((state) => changeLists(state, (list) => list.filter((entry) => entry.id !== item.id)));
    collections.refresh();
    show('success', messages.deleted(titleOf(item)));
  };

  // Open the form for a new item or for an existing one; an open panel is replaced.
  const openAdd = () => {
    setDeleteId(null);
    itemForm.openForm('add');
  };
  const openEdit = (item) => {
    setDeleteId(null);
    itemForm.openForm('edit', item);
  };

  return {
    collectionsState: { loading: collections.loading, error: collections.error, retry: collections.reload },
    hasCollections: schemas.length > 0,
    schema,
    tabs,
    tabId: name,
    changeTab,
    itemsState: { loading: !current || (current.loading && !current.items), error: current && !current.items ? current.error : null, retry: () => fetchItems(name, false) },
    items,
    counts,
    visible,
    query,
    setQuery,
    status,
    setStatus,
    choiceFilters,
    filtersActive,
    busy: rowMutation.busy,
    deleteId,
    askDelete,
    cancelDelete,
    confirmDelete,
    toggleVisible,
    move,
    notice,
    form: itemForm.form,
    openAdd,
    openEdit,
    closeForm: itemForm.closeForm,
    submitForm: itemForm.submitForm,
    resetPhoto: itemForm.resetPhoto,
    formBusy: itemForm.busy,
    formError: itemForm.error,
    formFieldErrors: itemForm.fieldErrors,
    photoError: itemForm.photoError,
  };
}
