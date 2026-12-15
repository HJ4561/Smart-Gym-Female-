// Import React helpers.
import { useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { createAdminTrainer, getAdminTrainerStats, getAdminTrainers, grantTrainerPortalAccess, updateAdminTrainer, uploadAdminTrainerPhoto } from '../api/adminTrainers.api';
import { buildTrainerBody } from '../utils/buildAdminTrainerModel';
import { describeApiError } from '../utils/describeApiError';
import { adminTrainersText } from '../data/admin/trainers';
import { adminSharedText } from '../data/admin/adminShared';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts and options of the trainer list.
const { filters, messages, table } = adminTrainersText;
// Delay in milliseconds between the last key press in the search field and the request.
const SEARCH_DELAY = 400;

// Replace one trainer of a list by its new version.
const replaceTrainer = (list, updated) => list.map((item) => (item.id === updated.id ? updated : item));

// Own the trainer list: chip, search, browser page, the open form, the hide question, the notices and the actions.
export function useTrainerDirectory() {
  // Selected chip and the typed search text; the search is sent after the delay.
  const [chip, setChip] = useState('all');
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);
  // The chip decides the status that is sent; the chip that shows everything sends none.
  const status = filters.find((filter) => filter.id === chip)?.status || undefined;

  // Load the list and the statistics; a changed filter cancels the older list request.
  const list = useRefreshableResource(getAdminTrainers, { status, search: search || undefined });
  const stats = useRefreshableResource(getAdminTrainerStats);

  // Rows of the list; the replacement of one row after a write is the only copy that is kept besides the resource.
  const [rows, setRows] = useState([]);
  const [source, setSource] = useState(null);
  if (list.data !== source) {
    setSource(list.data);
    setRows(list.data ?? []);
  }

  // Browser page; it returns to the first page whenever the chip or the search text changes.
  const [page, setPage] = useState(1);
  const pageKey = `${chip}|${search}`;
  const [lastPageKey, setLastPageKey] = useState(pageKey);
  if (pageKey !== lastPageKey) {
    setLastPageKey(pageKey);
    setPage(1);
  }
  const pageCount = Math.max(1, Math.ceil(rows.length / table.pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * table.pageSize;
  const visible = rows.slice(firstIndex, firstIndex + table.pageSize);

  // Open form ({ mode, trainer }) and the id of the trainer waiting for the hide question.
  const [form, setForm] = useState(null);
  const [hideId, setHideId] = useState(null);
  // Result message of the last action.
  const { notice, show } = useActionNotice();
  // One mutation per kind of control, so a form, a row action and a confirm step never block each other.
  const formMutation = useAdminMutation();
  const rowMutation = useAdminMutation();
  const hideMutation = useAdminMutation();
  const portalMutation = useAdminMutation();
  // The trainer whose coach portal dialog is open, or null.
  const [portalFor, setPortalFor] = useState(null);

  // Open the form for a new trainer after closing the hide question.
  const openAdd = () => {
    formMutation.reset();
    setHideId(null);
    setForm({ mode: 'add', trainer: null });
  };
  // Open the form for an existing trainer after closing the hide question.
  const openEdit = (trainer) => {
    formMutation.reset();
    setHideId(null);
    setForm({ mode: 'edit', trainer });
  };
  // Close the form without saving.
  const closeForm = () => {
    formMutation.reset();
    setForm(null);
  };

  // Save the form: create a trainer or send only the changed fields, then upload the chosen photo.
  // A failed upload keeps the saved trainer and leaves the panel open in edit mode.
  const saveTrainer = async ({ values, file }) => {
    const trainer = form?.trainer ?? null;
    const changes = trainer ? buildTrainerBody(values, trainer) : null;
    const hasChanges = !trainer || Object.keys(changes).length > 0;
    // Nothing changed and no photo chosen: no request and the panel closes.
    if (!hasChanges && !file) {
      setForm(null);
      return;
    }
    const result = await formMutation.run(async () => {
      let saved = trainer;
      if (hasChanges) saved = trainer ? await updateAdminTrainer({ id: trainer.id, changes }) : await createAdminTrainer({ values });
      let photoError = '';
      if (file) {
        try {
          saved = await uploadAdminTrainerPhoto({ id: saved.id, file });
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
    // An edited trainer replaces its row; a new trainer appears after a quiet reload of the list.
    if (trainer) setRows((current) => replaceTrainer(current, saved));
    else list.refresh();
    stats.refresh();
    if (photoError) {
      setForm({ mode: 'edit', trainer: saved });
      show('error', messages.photoFailed(photoError));
      return;
    }
    setForm(null);
    show('success', trainer ? messages.saved(saved) : messages.created(saved));
  };

  // Send one change of a flag with a single patch, replace the row by the answer and show the result.
  const patchTrainer = async (trainer, changes, successMessage) => {
    const result = await rowMutation.run(() => updateAdminTrainer({ id: trainer.id, changes }));
    if (!result.ok) {
      if (result.error) show('error', result.error);
      return false;
    }
    setRows((current) => replaceTrainer(current, result.value));
    stats.refresh();
    show('success', successMessage);
    return true;
  };

  // Verify or unverify a trainer at once.
  const toggleVerified = (trainer) => patchTrainer(trainer, { is_verified: !trainer.verified }, trainer.verified ? messages.unverified(trainer) : messages.verified(trainer));
  // Show a hidden trainer again at once.
  const showTrainer = (trainer) => patchTrainer(trainer, { is_active: true }, messages.shown(trainer));

  // Open the hide question after closing the form.
  const requestHide = (trainer) => {
    hideMutation.reset();
    setForm(null);
    setHideId(trainer.id);
  };
  // Close the hide question.
  const cancelHide = () => {
    hideMutation.reset();
    setHideId(null);
  };
  // Hide the trainer once; a refusal such as hiding the own account shows as the notice and the row stays.
  const confirmHide = async (trainer) => {
    const result = await hideMutation.run(() => updateAdminTrainer({ id: trainer.id, changes: { is_active: false } }));
    setHideId(null);
    if (!result.ok) {
      if (result.error) show('error', result.error);
      return;
    }
    setRows((current) => replaceTrainer(current, result.value));
    stats.refresh();
    show('success', messages.hidden(trainer));
  };

  // Open the coach portal dialog of a trainer after forgetting an older refusal.
  const openPortal = (trainer) => {
    portalMutation.reset();
    setPortalFor(trainer);
  };
  // Close the coach portal dialog.
  const closePortal = () => {
    portalMutation.reset();
    setPortalFor(null);
  };
  // Open or reset the coach portal sign-in; the sentence of the backend becomes the notice, the dialog closes and the list reloads quietly so the pill updates.
  // A refusal stays inside the dialog.
  const grantPortal = async (password) => {
    if (!portalFor) return;
    const result = await portalMutation.run(() => grantTrainerPortalAccess({ id: portalFor.id, password: String(password ?? '') }));
    if (!result.ok) return;
    setPortalFor(null);
    list.refresh();
    show('success', result.value || messages.portalSent);
  };

  return {
    chip,
    setChip,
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
    stats: stats.data,
    statsLoading: stats.loading,
    statsError: stats.error,
    reloadStats: stats.reload,
    notice,
    form,
    formBusy: formMutation.busy,
    formError: formMutation.error,
    formFieldErrors: formMutation.fieldErrors,
    rowBusy: rowMutation.busy,
    hideId,
    hideBusy: hideMutation.busy,
    portalFor,
    openPortal,
    closePortal,
    grantPortal,
    portalBusy: portalMutation.busy,
    portalError: portalMutation.error || Object.values(portalMutation.fieldErrors).filter(Boolean).join(' '),
    openAdd,
    openEdit,
    closeForm,
    saveTrainer,
    toggleVerified,
    showTrainer,
    requestHide,
    cancelHide,
    confirmHide,
  };
}
