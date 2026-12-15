// Import React helpers.
import { useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { createAdminPlan, deleteAdminPlan, getAdminPlans, updateAdminPlan } from '../api/adminNutrition.api';
import { buildPlanBody } from '../utils/buildAdminNutritionPlanModel';
import { adminNutritionText } from '../data/admin/nutrition';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts and options of the plan list.
const { filters, messages, table } = adminNutritionText;
// Delay in milliseconds between the last key press in the search field and the request.
const SEARCH_DELAY = 400;

// Replace one plan of a list by its new version.
const replacePlan = (list, updated) => list.map((item) => (item.id === updated.id ? updated : item));

// Own the plan list: chip, search, browser page, the two counts of the tiles, the open editor and the notices.
export function usePlanQueue() {
  // Selected chip and the typed search text; the desk opens on all plans and the search is sent after the delay.
  const [chip, setChip] = useState('all');
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);
  // The chip decides the status that is sent to the backend.
  const status = filters.find((filter) => filter.id === chip)?.status;

  // Load the list and the two lists that give the numbers of the tiles; a changed filter cancels the older list request.
  const list = useRefreshableResource(getAdminPlans, { status, q: search || undefined });
  const review = useRefreshableResource(getAdminPlans, { status: 'to_review' });
  const active = useRefreshableResource(getAdminPlans, { status: 'active' });

  // Rows of the list; the replacement of one row after a save is the only copy that is kept besides the resource.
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

  // The plan whose editor is open and the result message of the last action.
  const [editing, setEditing] = useState(null);
  const { notice, show } = useActionNotice();
  const mutation = useAdminMutation();
  // The creation form and the removal have their own mutations, so they never block the editor.
  const [creating, setCreating] = useState(false);
  const createMutation = useAdminMutation();
  const deleteMutation = useAdminMutation();

  // Open the editor of a plan; an older refusal is forgotten.
  const openEditor = (plan) => {
    mutation.reset();
    deleteMutation.reset();
    setEditing(plan);
  };
  // Close the editor without saving.
  const closeEditor = () => {
    mutation.reset();
    deleteMutation.reset();
    setEditing(null);
  };

  // Open the form that creates a plan; an older refusal is forgotten.
  const openCreate = () => {
    createMutation.reset();
    setEditing(null);
    setCreating(true);
  };
  // Close the creation form without saving.
  const closeCreate = () => {
    createMutation.reset();
    setCreating(false);
  };
  // Create the plan; the lists and the two counts reload quietly because the new plan is active at once.
  const createPlan = async ({ values }) => {
    const result = await createMutation.run(() => createAdminPlan({ values }));
    if (!result.ok) return;
    list.refresh();
    review.refresh();
    active.refresh();
    setCreating(false);
    show('success', messages.created(result.value));
  };
  // Delete the plan of the open editor; a refusal, such as a plan the member paid for, stays in the editor.
  const deletePlan = async (plan) => {
    const result = await deleteMutation.run(() => deleteAdminPlan({ id: plan.id }));
    if (!result.ok) return;
    setRows((current) => current.filter((item) => item.id !== plan.id));
    review.refresh();
    active.refresh();
    setEditing(null);
    show('success', messages.deleted(plan));
  };

  // Save the editor: send only the changed fields. Saving marks the plan as reviewed, so an unreviewed plan without changes sends its current calories.
  // A reviewed plan without changes sends nothing and the editor closes.
  const savePlan = async ({ values }) => {
    const plan = editing;
    if (!plan) return;
    let changes = buildPlanBody(values, plan);
    if (Object.keys(changes).length === 0) {
      if (plan.reviewedAt) {
        setEditing(null);
        return;
      }
      changes = { target_calories: values.calories };
    }
    const result = await mutation.run(() => updateAdminPlan({ id: plan.id, changes }));
    if (!result.ok) return;
    // The row is replaced by the answer and the two counts reload quietly.
    setRows((current) => replacePlan(current, result.value));
    review.refresh();
    active.refresh();
    setEditing(null);
    show('success', messages.saved(plan));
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
    counts: { review: review.data?.length ?? 0, active: active.data?.length ?? 0 },
    countsLoading: review.loading || active.loading,
    countsError: review.error || active.error,
    reloadCounts: () => {
      review.reload();
      active.reload();
    },
    notice,
    editing,
    editorBusy: mutation.busy,
    editorError: mutation.error,
    editorFieldErrors: mutation.fieldErrors,
    deleteBusy: deleteMutation.busy,
    deleteError: deleteMutation.error,
    creating,
    createBusy: createMutation.busy,
    createError: createMutation.error,
    createFieldErrors: createMutation.fieldErrors,
    openCreate,
    closeCreate,
    createPlan,
    deletePlan,
    openEditor,
    closeEditor,
    savePlan,
  };
}
