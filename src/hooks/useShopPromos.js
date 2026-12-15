// Import React helpers.
import { useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { withdrawStaffRequest } from '../api/staffApprovals.api';
import { createAdminShopPromo, deleteAdminShopPromo, getAdminShopPromos, updateAdminShopPromo } from '../api/adminShopPromos.api';
import { buildShopPromoBody } from '../utils/buildShopPromoModel';
import { adminShopPromosText } from '../data/admin/shopPromos';
import { adminSharedText } from '../data/admin/adminShared';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts of the notices.
const { messages } = adminShopPromosText;

// Replace one promo code of a list by its new version.
const replacePromo = (list, updated) => list.map((item) => (item.id === updated.id ? updated : item));

// Own the promo codes tab: the loaded list, the form, the delete question, the notices and the actions.
// "canWithdraw" lets a staff member take back a change that waits for an administrator.
export function useShopPromos({ canWithdraw = false } = {}) {
  // Search text typed by the administrator; the backend applies it after a short pause in typing.
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), 300);
  // Load the promo codes that match the search.
  const resource = useRefreshableResource(getAdminShopPromos, { q: search });
  // Rows of the list; the replacement of one row after a write is the only copy that is kept besides the resource.
  const [rows, setRows] = useState([]);
  const [source, setSource] = useState(null);
  if (resource.data !== source) {
    setSource(resource.data);
    setRows(resource.data ?? []);
  }
  // Open form ({ mode, promo }) and the code waiting for the delete question.
  const [form, setForm] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  // Result message of the last action.
  const { notice, show } = useActionNotice();
  // One mutation per kind of control, so a form, a row action and a delete step never block each other.
  const formMutation = useAdminMutation();
  const rowMutation = useAdminMutation();
  const deleteMutation = useAdminMutation();

  // Close the delete question and open the form for a new code.
  const openAdd = () => {
    formMutation.reset();
    setDeleteId(null);
    setForm({ mode: 'add', promo: null });
  };
  // Close the delete question and open the form for an existing code.
  const openEdit = (promo) => {
    formMutation.reset();
    setDeleteId(null);
    setForm({ mode: 'edit', promo });
  };
  // Close the form without saving.
  const closeForm = () => {
    formMutation.reset();
    setForm(null);
  };

  // Save the form: create a code, or send only the changed fields of an existing one.
  const savePromo = async (values) => {
    const promo = form?.promo ?? null;
    const changes = promo ? buildShopPromoBody(values, promo) : null;
    // Nothing changed: no request and the panel closes.
    if (promo && Object.keys(changes).length === 0) {
      setForm(null);
      return;
    }
    const result = await formMutation.run(() => (promo ? updateAdminShopPromo({ id: promo.id, changes }) : createAdminShopPromo({ values })));
    if (!result.ok) return;
    setForm(null);
    // The backend decides whether a code is valid, so the list reloads quietly after a save.
    setRows((current) => (promo ? replacePromo(current, result.value) : [...current, result.value]));
    resource.refresh();
    // A new code that waits for its first approval says so; a sentence of the backend about a waiting change comes first.
    const fallback = promo ? messages.saved(result.value) : result.value.approvalStatus === 'pending' ? messages.sentForApproval(result.value) : messages.created(result.value);
    show('success', result.value.notice || fallback);
  };

  // Switch a code on or off and report the result.
  const switchActive = async (promo) => {
    const result = await rowMutation.run(() => updateAdminShopPromo({ id: promo.id, changes: { is_active: !promo.active } }));
    if (!result.ok) {
      show('error', result.error || adminSharedText.fallbackError);
      return false;
    }
    setRows((current) => replacePromo(current, result.value));
    resource.refresh();
    show('success', result.value.notice || (promo.active ? messages.switchedOff(promo) : messages.switchedOn(promo)));
    return true;
  };

  // Open the delete question.
  const requestDelete = (promo) => {
    deleteMutation.reset();
    setForm(null);
    setDeleteId(promo.id);
  };
  // Close the delete question.
  const cancelDelete = () => {
    deleteMutation.reset();
    setDeleteId(null);
  };
  // Send the delete request once and remove the row after success; a refusal stays visible in the question.
  const confirmDelete = async (promo) => {
    const result = await deleteMutation.run(() => deleteAdminShopPromo({ id: promo.id }));
    if (!result.ok) return;
    setDeleteId(null);
    // A live code of a staff member is removed only after an administrator agrees, so the row stays and the sentence of the backend is shown.
    if (result.value) {
      resource.refresh();
      show('success', result.value);
      return;
    }
    setRows((current) => current.filter((item) => item.id !== promo.id));
    show('success', messages.deleted(promo));
  };

  // Take back every request of a promo code that waits for an administrator and reload the list quietly.
  const withdrawRequest = async (promo) => {
    const result = await rowMutation.run(async () => {
      for (const id of promo.pendingIds) await withdrawStaffRequest({ id });
    });
    if (!result.ok) {
      show('error', result.error || adminSharedText.fallbackError);
      return false;
    }
    resource.refresh();
    show('success', messages.withdrawn(promo));
    return true;
  };
  // Switch a used code off instead of deleting it and close the question after success.
  const switchOffInstead = async (promo) => {
    if (await switchActive(promo)) setDeleteId(null);
  };

  return {
    query,
    setQuery,
    items: rows,
    loading: resource.loading,
    error: resource.error,
    reload: resource.reload,
    notice,
    form,
    formBusy: formMutation.busy,
    formError: formMutation.error,
    formFieldErrors: formMutation.fieldErrors,
    rowBusy: rowMutation.busy,
    deleteId,
    deleteBusy: deleteMutation.busy,
    deleteError: deleteMutation.error,
    openAdd,
    openEdit,
    closeForm,
    savePromo,
    switchActive,
    requestDelete,
    cancelDelete,
    confirmDelete,
    switchOffInstead,
    withdrawRequest: canWithdraw ? withdrawRequest : undefined,
  };
}
