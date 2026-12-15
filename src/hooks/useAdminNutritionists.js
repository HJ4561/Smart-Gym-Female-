// Import React helpers.
import { useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { createAdminNutritionist, deleteAdminNutritionist, getAdminNutritionists, updateAdminNutritionist, uploadAdminNutritionistPhoto } from '../api/adminNutrition.api';
import { buildNutritionistBody, buildNutritionistSummary } from '../utils/buildAdminNutritionistModel';
import { describeApiError } from '../utils/describeApiError';
import { adminNutritionText } from '../data/admin/nutrition';
import { adminSharedText } from '../data/admin/adminShared';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts and options of the nutritionist list.
const { messages, table } = adminNutritionText.nutritionists;
// Delay in milliseconds between the last key press in the search field and the request.
const SEARCH_DELAY = 400;

// Replace one nutritionist of a list by its new version.
const replaceItem = (list, updated) => list.map((item) => (item.id === updated.id ? updated : item));

// Own the nutritionist list: the search, the browser page, the open form, the notices and the actions.
// The list without a search is kept apart, because the tiles of the page always describe every nutritionist.
export function useAdminNutritionists() {
  // The typed search text; the search is sent after the delay.
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);

  // Load the list; a changed search cancels the older request.
  const list = useRefreshableResource(getAdminNutritionists, { search: search || undefined });

  // Rows of the list and the list of every nutritionist; both are replaced by a fresh answer, and a row is replaced after a write.
  const [rows, setRows] = useState([]);
  const [everyone, setEveryone] = useState(null);
  const [source, setSource] = useState(null);
  if (list.data !== source) {
    setSource(list.data);
    setRows(list.data ?? []);
    if (list.data && !search) setEveryone(list.data);
  }

  // Browser page; it returns to the first page whenever the search text changes.
  const [page, setPage] = useState(1);
  const [lastSearch, setLastSearch] = useState(search);
  if (search !== lastSearch) {
    setLastSearch(search);
    setPage(1);
  }
  const pageCount = Math.max(1, Math.ceil(rows.length / table.pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * table.pageSize;
  const visible = rows.slice(firstIndex, firstIndex + table.pageSize);

  // The open form ({ mode, item }) and the result message of the last action.
  const [form, setForm] = useState(null);
  const { notice, show } = useActionNotice();
  // One mutation per kind of control, so a form and a row action never block each other.
  const formMutation = useAdminMutation();
  const rowMutation = useAdminMutation();
  // The delete step of the edit form has its own mutation, so its refusal shows next to the question and never on the form.
  const deleteMutation = useAdminMutation();

  // Replace a nutritionist in the list and in the list of everyone.
  const applyUpdate = (updated) => {
    setRows((current) => replaceItem(current, updated));
    setEveryone((current) => (current ? replaceItem(current, updated) : current));
  };
  // Load the list of everyone again without a loading state, for the case that a search hides the change.
  const refreshEveryone = () => {
    getAdminNutritionists()
      .then(setEveryone)
      .catch(() => {});
  };

  // Open the form for a new nutritionist.
  const openAdd = () => {
    formMutation.reset();
    deleteMutation.reset();
    setForm({ mode: 'add', item: null });
  };
  // Open the form for an existing nutritionist.
  const openEdit = (item) => {
    formMutation.reset();
    deleteMutation.reset();
    setForm({ mode: 'edit', item });
  };
  // Close the form without saving.
  const closeForm = () => {
    formMutation.reset();
    deleteMutation.reset();
    setForm(null);
  };

  // Save the form: create a nutritionist or send only the changed fields, then upload the chosen photo.
  // A failed upload keeps the saved nutritionist and leaves the panel open in edit mode.
  const saveNutritionist = async ({ values, file }) => {
    const item = form?.item ?? null;
    const changes = item ? buildNutritionistBody(values, item) : null;
    const hasChanges = !item || Object.keys(changes).length > 0;
    // Nothing changed and no photo chosen: no request and the panel closes.
    if (!hasChanges && !file) {
      setForm(null);
      return;
    }
    const result = await formMutation.run(async () => {
      let saved = item;
      if (hasChanges) saved = item ? await updateAdminNutritionist({ id: item.id, changes }) : await createAdminNutritionist({ values });
      let photoError = '';
      if (file) {
        try {
          saved = await uploadAdminNutritionistPhoto({ id: saved.id, file });
        } catch (failure) {
          // A cancelled request is not a failed upload.
          if (failure?.name === 'AbortError') throw failure;
          photoError = describeApiError(failure).error || adminSharedText.fallbackError;
        }
      }
      return { saved, photoError };
    });
    if (!result.ok) return;
    const { saved, photoError } = result.value;
    // An edited nutritionist replaces its row; a new one appears after a quiet reload of the list.
    if (item) applyUpdate(saved);
    else {
      list.refresh();
      if (search) refreshEveryone();
    }
    if (photoError) {
      setForm({ mode: 'edit', item: saved });
      show('error', messages.photoFailed(photoError));
      return;
    }
    setForm(null);
    show('success', item ? messages.saved(saved) : messages.created(saved));
  };

  // Delete a nutritionist; the backend refuses when plans are on record, and that sentence stays next to the confirm question.
  const deleteNutritionist = async (item) => {
    const result = await deleteMutation.run(() => deleteAdminNutritionist({ id: item.id }));
    if (!result.ok) return;
    // The row disappears at once and the list reloads quietly, so the tiles and the pages follow.
    setRows((current) => current.filter((row) => row.id !== item.id));
    setEveryone((current) => (current ? current.filter((row) => row.id !== item.id) : current));
    list.refresh();
    if (search) refreshEveryone();
    setForm(null);
    show('success', messages.deleted(item));
  };

  // Send one change of a flag with a single patch, replace the row by the answer and show the result.
  const patchItem = async (item, changes, successMessage) => {
    const result = await rowMutation.run(() => updateAdminNutritionist({ id: item.id, changes }));
    if (!result.ok) {
      if (result.error) show('error', result.error);
      return false;
    }
    applyUpdate(result.value);
    show('success', successMessage(result.value));
    return true;
  };
  // Verify or unverify a nutritionist at once.
  const toggleVerified = (item) => patchItem(item, { is_verified: !item.verified }, item.verified ? messages.unverified : messages.verified);
  // Take clients on or off at once.
  const toggleAccepting = (item) => patchItem(item, { is_accepting_clients: !item.accepting }, item.accepting ? messages.notTaking : messages.taking);

  return {
    query,
    setQuery,
    rows,
    visible,
    total: rows.length,
    page: currentPage,
    setPage,
    pageCount,
    listLoading: list.loading,
    listError: list.error,
    reloadList: list.reload,
    everyone,
    summary: everyone ? buildNutritionistSummary(everyone) : null,
    everyoneLoading: everyone === null && list.loading,
    everyoneError: everyone === null ? list.error : null,
    notice,
    form,
    formBusy: formMutation.busy,
    formError: formMutation.error,
    formFieldErrors: formMutation.fieldErrors,
    rowBusy: rowMutation.busy,
    deleteBusy: deleteMutation.busy,
    deleteError: deleteMutation.error,
    resetDelete: deleteMutation.reset,
    openAdd,
    openEdit,
    closeForm,
    saveNutritionist,
    deleteNutritionist,
    toggleVerified,
    toggleAccepting,
  };
}
