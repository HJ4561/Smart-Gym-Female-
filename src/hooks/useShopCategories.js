// Import React helpers.
import { useCallback, useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { withdrawStaffRequest } from '../api/staffApprovals.api';
import { createAdminShopCategory, deleteAdminShopCategory, getAdminShopCategories, updateAdminShopCategory } from '../api/adminShopCategories.api';
import { buildShopCategoryBody } from '../utils/buildShopCategoryModel';
import { adminShopCategoriesText } from '../data/admin/shopCategories';
import { adminSharedText } from '../data/admin/adminShared';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useRefreshableResource } from './useRefreshableResource';

// Texts of the notices.
const { messages } = adminShopCategoriesText;

// Replace one category of a list by its new version.
const replaceCategory = (list, updated) => list.map((item) => (item.id === updated.id ? updated : item));

// Own the categories tab: the loaded list, the form, the hide and delete questions, the notices and the actions.
// "version" grows after every successful change so that the product list can reload quietly.
// "canWithdraw" lets a staff member take back a change that waits for an administrator.
export function useShopCategories({ canWithdraw = false } = {}) {
  // Load the categories; the list stays loaded while the page is open.
  const resource = useRefreshableResource(getAdminShopCategories);
  // Rows of the list; the replacement of one row after a write is the only copy that is kept besides the resource.
  const [rows, setRows] = useState([]);
  const [source, setSource] = useState(null);
  if (resource.data !== source) {
    setSource(resource.data);
    setRows(resource.data ?? []);
  }
  // Counter that grows after every successful change.
  const [version, setVersion] = useState(0);
  // Open form ({ mode, category }), category waiting for the hide question and category waiting for the delete question.
  const [form, setForm] = useState(null);
  const [hideId, setHideId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  // Result message of the last action.
  const { notice, show } = useActionNotice();
  // One mutation per kind of control, so a form, a row action and a delete step never block each other.
  const formMutation = useAdminMutation();
  const rowMutation = useAdminMutation();
  const deleteMutation = useAdminMutation();

  // Announce a successful change to the products page.
  const bump = useCallback(() => setVersion((value) => value + 1), []);

  // Close every question and open the form for a new category.
  const openAdd = () => {
    formMutation.reset();
    setHideId(null);
    setDeleteId(null);
    setForm({ mode: 'add', category: null });
  };
  // Close every question and open the form for an existing category.
  const openEdit = (category) => {
    formMutation.reset();
    setHideId(null);
    setDeleteId(null);
    setForm({ mode: 'edit', category });
  };
  // Close the form without saving.
  const closeForm = () => {
    formMutation.reset();
    setForm(null);
  };

  // Save the form: create a category, or send only the changed fields of an existing one.
  const saveCategory = async (values) => {
    const category = form?.category ?? null;
    const changes = category ? buildShopCategoryBody(values, category) : null;
    // Nothing changed: no request and the panel closes.
    if (category && Object.keys(changes).length === 0) {
      setForm(null);
      return;
    }
    const result = await formMutation.run(() => (category ? updateAdminShopCategory({ id: category.id, changes }) : createAdminShopCategory({ values })));
    if (!result.ok) return;
    setForm(null);
    // A new category is placed last by the backend, so the list reloads; an edited one replaces its row.
    if (category) setRows((current) => replaceCategory(current, result.value));
    else resource.refresh();
    // A new category that waits for its first approval says so; a sentence of the backend about a waiting change comes first.
    const fallback = category ? messages.saved(result.value) : result.value.approvalStatus === 'pending' ? messages.sentForApproval(result.value) : messages.created(result.value);
    show('success', result.value.notice || fallback);
    bump();
  };

  // Hide or show a category and report the result; the list and the products reload quietly afterwards.
  const switchActive = async (category) => {
    const result = await rowMutation.run(() => updateAdminShopCategory({ id: category.id, changes: { is_active: !category.active } }));
    if (!result.ok) {
      show('error', result.error || adminSharedText.fallbackError);
      return false;
    }
    setRows((current) => replaceCategory(current, result.value));
    setHideId(null);
    show('success', result.value.notice || (category.active ? messages.hidden(category) : messages.shown(category)));
    bump();
    return true;
  };

  // Hiding a category that has products asks first; showing a category and hiding an empty one needs no question.
  const requestToggle = (category) => {
    if (category.active && category.productCount > 0) {
      rowMutation.reset();
      setDeleteId(null);
      setHideId(category.id);
      return Promise.resolve(false);
    }
    return switchActive(category);
  };
  // Close the hide question.
  const cancelHide = () => setHideId(null);

  // Open the delete question; only an empty category can be deleted.
  const requestDelete = (category) => {
    if (category.productCount > 0) return;
    deleteMutation.reset();
    setHideId(null);
    setDeleteId(category.id);
  };
  // Close the delete question.
  const cancelDelete = () => {
    deleteMutation.reset();
    setDeleteId(null);
  };
  // Send the delete request once and remove the row after success; a refusal stays visible in the question.
  const confirmDelete = async (category) => {
    const result = await deleteMutation.run(() => deleteAdminShopCategory({ id: category.id }));
    if (!result.ok) return;
    setDeleteId(null);
    // A live category of a staff member is removed only after an administrator agrees, so the row stays and the sentence of the backend is shown.
    if (result.value) {
      resource.refresh();
      show('success', result.value);
      return;
    }
    setRows((current) => current.filter((item) => item.id !== category.id));
    show('success', messages.deleted(category));
    bump();
  };

  // Take back every request of a category that waits for an administrator and reload the list quietly.
  const withdrawRequest = async (category) => {
    const result = await rowMutation.run(async () => {
      for (const id of category.pendingIds) await withdrawStaffRequest({ id });
    });
    if (!result.ok) {
      show('error', result.error || adminSharedText.fallbackError);
      return false;
    }
    resource.refresh();
    show('success', messages.withdrawn(category));
    return true;
  };

  return {
    items: rows,
    loading: resource.loading,
    error: resource.error,
    reload: resource.reload,
    version,
    notice,
    form,
    formBusy: formMutation.busy,
    formError: formMutation.error,
    formFieldErrors: formMutation.fieldErrors,
    rowBusy: rowMutation.busy,
    hideId,
    deleteId,
    deleteBusy: deleteMutation.busy,
    deleteError: deleteMutation.error,
    openAdd,
    openEdit,
    closeForm,
    saveCategory,
    requestToggle,
    switchActive,
    cancelHide,
    requestDelete,
    cancelDelete,
    confirmDelete,
    withdrawRequest: canWithdraw ? withdrawRequest : undefined,
  };
}
