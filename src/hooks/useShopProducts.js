// Import React helpers.
import { useEffect, useMemo, useRef, useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { withdrawStaffRequest } from '../api/staffApprovals.api';
import { createAdminShopProduct, deleteAdminShopProduct, getAdminShopLowIds, getAdminShopProducts, getAdminShopStats, getNextProductSku, updateAdminShopProduct, uploadAdminShopProductImage } from '../api/adminShopProducts.api';
import { buildShopProductBody } from '../utils/buildShopProductModel';
import { describeApiError } from '../utils/describeApiError';
import { adminShopProductsText } from '../data/admin/shopProducts';
import { adminSharedText } from '../data/admin/adminShared';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts and options of the product list.
const { filters, messages, table } = adminShopProductsText;
// Delay in milliseconds between the last key press in the search field and the request.
const SEARCH_DELAY = 400;

// Replace one product of a list by its new version.
const replaceProduct = (list, updated) => list.map((item) => (item.id === updated.id ? updated : item));

// Own the product list: chip, category, search, browser page, the open form, the delete question, the notices and the actions.
// "categories" is the list of the categories tab and "categoriesVersion" grows whenever a category changed, so the products reload quietly.
// "canWithdraw" lets a staff member take back a change that waits for an administrator.
export function useShopProducts({ categories, categoriesVersion, canWithdraw = false }) {
  // Selected chip, category and the typed search text; the search is sent after the delay.
  const [chip, setChip] = useState('all');
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);
  // The chip decides the status that is sent; the chip that shows everything sends none.
  const status = filters.find((filter) => filter.id === chip)?.status || undefined;

  // Load the list, the ids of the low stock products and the statistics; a changed filter cancels the older list request.
  const list = useRefreshableResource(getAdminShopProducts, { status, category: category || undefined, q: search || undefined });
  const low = useRefreshableResource(getAdminShopLowIds);
  const stats = useRefreshableResource(getAdminShopStats);

  // Rows of the list; the replacement of one row after a write is the only copy that is kept besides the resource.
  const [rows, setRows] = useState([]);
  const [source, setSource] = useState(null);
  if (list.data !== source) {
    setSource(list.data);
    setRows(list.data ?? []);
  }

  // Browser page; it returns to the first page whenever the chip, the category or the search text changes.
  const [page, setPage] = useState(1);
  const pageKey = `${chip}|${category}|${search}`;
  const [lastPageKey, setLastPageKey] = useState(pageKey);
  if (pageKey !== lastPageKey) {
    setLastPageKey(pageKey);
    setPage(1);
  }
  const pageCount = Math.max(1, Math.ceil(rows.length / table.pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * table.pageSize;
  const visible = rows.slice(firstIndex, firstIndex + table.pageSize);

  // Ids that the backend counts as low on stock.
  const lowIds = useMemo(() => new Set(low.data ?? []), [low.data]);

  // Open form ({ mode, product }) and the product waiting for the delete question.
  const [form, setForm] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  // Result message of the last action.
  const { notice, show } = useActionNotice();
  // One mutation per kind of control, so a form, a row action and a delete step never block each other.
  const formMutation = useAdminMutation();
  const rowMutation = useAdminMutation();
  const deleteMutation = useAdminMutation();

  // Reload the low stock ids and the statistics quietly after a successful write.
  const afterWrite = () => {
    low.refresh();
    stats.refresh();
  };

  // Reload quietly whenever a category was changed, because hiding a category hides its products.
  const seenVersion = useRef(categoriesVersion);
  const { refresh: refreshList } = list;
  const { refresh: refreshLow } = low;
  const { refresh: refreshStats } = stats;
  useEffect(() => {
    if (seenVersion.current === categoriesVersion) return;
    seenVersion.current = categoriesVersion;
    refreshList();
    refreshLow();
    refreshStats();
  }, [categoriesVersion, refreshList, refreshLow, refreshStats]);

  // Open the form for a new product after closing the delete question.
  const openAdd = () => {
    formMutation.reset();
    setDeleteId(null);
    setForm({ mode: 'add', product: null });
  };
  // Open the form for an existing product after closing the delete question.
  const openEdit = (product) => {
    formMutation.reset();
    setDeleteId(null);
    setForm({ mode: 'edit', product });
  };
  // Close the form without saving.
  const closeForm = () => {
    formMutation.reset();
    setForm(null);
  };

  // Save the form: create a product or send only the changed fields, then upload the chosen photo.
  // A failed upload keeps the saved product and leaves the panel open in edit mode.
  const saveProduct = async ({ values, file }) => {
    const product = form?.product ?? null;
    const changes = product ? buildShopProductBody(values, product) : null;
    const hasChanges = !product || Object.keys(changes).length > 0;
    // Nothing changed and no photo chosen: no request and the panel closes.
    if (!hasChanges && !file) {
      setForm(null);
      return;
    }
    const result = await formMutation.run(async () => {
      let saved = product;
      // Sentence of the backend that says the change was sent to an administrator; the last one wins.
      let notice = '';
      if (hasChanges) {
        saved = product ? await updateAdminShopProduct({ id: product.id, changes }) : await createAdminShopProduct({ values });
        notice = saved.notice;
      }
      let photoError = '';
      if (file) {
        try {
          saved = await uploadAdminShopProductImage({ id: saved.id, file });
          notice = saved.notice || notice;
        } catch (failure) {
          // A cancelled request is not a failed upload.
          if (failure?.name === 'AbortError') throw failure;
          photoError = describeApiError(failure).error || adminSharedText.fallbackError;
        }
      }
      return { saved, photoError, notice };
    });
    if (!result.ok) return;
    const { saved, photoError, notice } = result.value;
    // An edited product replaces its row; a new product appears after a quiet reload of the list.
    if (product) setRows((current) => replaceProduct(current, saved));
    else list.refresh();
    afterWrite();
    if (photoError) {
      setForm({ mode: 'edit', product: saved });
      show('error', messages.photoFailed(photoError));
      return;
    }
    setForm(null);
    // A new product that waits for its first approval says so; a sentence of the backend about a waiting change comes first.
    const fallback = product ? messages.saved(saved) : saved.approvalStatus === 'pending' ? messages.sentForApproval(saved) : messages.created(saved);
    show('success', notice || fallback);
  };

  // Hide a visible product or show a hidden one again; the result tells whether the change was saved.
  const toggleActive = async (product) => {
    const result = await rowMutation.run(() => updateAdminShopProduct({ id: product.id, changes: { is_active: !product.active } }));
    if (!result.ok) {
      show('error', result.error || adminSharedText.fallbackError);
      return false;
    }
    setRows((current) => replaceProduct(current, result.value));
    afterWrite();
    show('success', result.value.notice || (product.active ? messages.hidden(product) : messages.shown(product)));
    return true;
  };

  // Open the delete question after closing the form.
  const requestDelete = (product) => {
    deleteMutation.reset();
    setForm(null);
    setDeleteId(product.id);
  };
  // Close the delete question.
  const cancelDelete = () => {
    deleteMutation.reset();
    setDeleteId(null);
  };
  // Send the delete request once and remove the row after success; a refusal stays visible in the question.
  const confirmDelete = async (product) => {
    const result = await deleteMutation.run(() => deleteAdminShopProduct({ id: product.id }));
    if (!result.ok) return;
    setDeleteId(null);
    // A live product of a staff member is removed only after an administrator agrees, so the row stays and the sentence of the backend is shown.
    if (result.value) {
      list.refresh();
      show('success', result.value);
      return;
    }
    setRows((current) => current.filter((item) => item.id !== product.id));
    afterWrite();
    show('success', messages.deleted(product));
  };
  // Hide a product that cannot be deleted because it was ordered before and close the question after success.
  const hideInstead = async (product) => {
    if (await toggleActive(product)) setDeleteId(null);
  };

  // Take back every request of a product that waits for an administrator and reload the list quietly.
  const withdrawRequest = async (product) => {
    const result = await rowMutation.run(async () => {
      for (const id of product.pendingIds) await withdrawStaffRequest({ id });
    });
    if (!result.ok) {
      show('error', result.error || adminSharedText.fallbackError);
      return false;
    }
    list.refresh();
    afterWrite();
    show('success', messages.withdrawn(product));
    return true;
  };

  // Ask for the next product code of a category; the code text is returned and a failure is thrown to the caller, so the hook keeps no state for it.
  const suggestSku = ({ categoryId, productId }) => getNextProductSku({ categoryId, productId });

  return {
    chip,
    setChip,
    category,
    setCategory,
    query,
    setQuery,
    categories,
    rows,
    visible,
    total: rows.length,
    page: currentPage,
    setPage,
    pageCount,
    listLoading: list.loading,
    listError: list.error,
    reloadList: list.reload,
    lowIds,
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
    deleteId,
    deleteBusy: deleteMutation.busy,
    deleteError: deleteMutation.error,
    openAdd,
    openEdit,
    closeForm,
    saveProduct,
    toggleActive,
    requestDelete,
    cancelDelete,
    confirmDelete,
    hideInstead,
    withdrawRequest: canWithdraw ? withdrawRequest : undefined,
    suggestSku,
  };
}
