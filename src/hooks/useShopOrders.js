// Import React helpers.
import { useState } from 'react';
// Import the API calls, the model helpers, the formatters, the texts and the shared hooks.
import { getAdminPaymentReview, getAdminShopOrders, getNoPaymentReview, refundAdminPayment, refundAdminShopOrder, setAdminShopOrderStatus } from '../api/adminShopOrders.api';
import { buildOrderCounts, getPaymentKind, getPaymentPresentation, getStatusPresentation } from '../utils/buildShopOrderModel';
import { buildCsv, downloadTextFile } from '../utils/downloadCsv';
import { formatMoney } from '../utils/formatMoney';
import { formatRequestedAt, isTodayInBranch } from '../utils/formatRequestedAt';
import { adminShopOrdersText } from '../data/admin/shopOrders';
import { adminSharedText } from '../data/admin/adminShared';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';
import { useAddressQuery, useApplyAddressQuery } from './useAddressQuery';

// Texts and options of the order list.
const { filters: allFilters, header, messages, periods, table, defaultFilter, defaultPeriod } = adminShopOrdersText;
// Delay in milliseconds between the last key press in the search field and the request.
const SEARCH_DELAY = 400;
// Number of milliseconds in one day.
const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Tell whether an order was placed within the selected period; "today" follows the calendar day of the gym.
function isInPeriod(order, periodValue) {
  const { days } = periods.find((item) => item.value === periodValue) ?? { days: null };
  // The period without a limit keeps every order, so an older open order never disappears.
  if (days === null) return true;
  const placed = new Date(order.createdAt).getTime();
  if (Number.isNaN(placed)) return false;
  if (days === 0) return isTodayInBranch(order.createdAt);
  return Date.now() - placed <= days * MS_PER_DAY;
}

// Replace one order of a list by its new version.
const replaceOrder = (list, updated) => list.map((item) => (item.number === updated.number ? updated : item));

// Own the order list: chip, search, period, browser page, the open detail panel, the payments in review, the notices and the actions.
// "adminView" is true in the admin area, where orders can be refunded, payments in review are listed and the list can be exported; the shop portal only moves orders along.
export function useShopOrders({ adminView = true } = {}) {
  // The chips of the list; the shop portal has no chip for the payments in review.
  const filters = adminView ? allFilters : allFilters.filter((filter) => filter.id !== 'review');
  // Selected chip, typed search text (sent after the delay), selected period and browser page.
  const [chip, setChip] = useState(defaultFilter);
  const addressQuery = useAddressQuery();
  const [query, setQuery] = useState(addressQuery);
  useApplyAddressQuery(addressQuery, setQuery);
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);
  const [period, setPeriod] = useState(defaultPeriod);
  const [page, setPage] = useState(1);
  // The chip decides the status that is sent; the chips that need no status send none.
  const status = filters.find((filter) => filter.id === chip)?.status || undefined;

  // Load the orders and the payments in review together; a changed chip or search cancels the older orders request.
  const ordersResource = useRefreshableResource(getAdminShopOrders, { status, q: search || undefined });
  const reviewResource = useRefreshableResource(adminView ? getAdminPaymentReview : getNoPaymentReview);

  // Rows and counts of the latest orders answer; the counts stay on screen while the next answer loads.
  const [rows, setRows] = useState([]);
  const [counts, setCounts] = useState({});
  const [ordersSource, setOrdersSource] = useState(null);
  if (ordersResource.data !== ordersSource) {
    setOrdersSource(ordersResource.data);
    setRows(ordersResource.data?.orders ?? []);
    if (ordersResource.data) setCounts(ordersResource.data.counts);
  }
  // Payments in review; a failed request leaves the list empty and silent.
  const [reviewRows, setReviewRows] = useState([]);
  const [reviewSource, setReviewSource] = useState(null);
  if (reviewResource.data !== reviewSource) {
    setReviewSource(reviewResource.data);
    setReviewRows(reviewResource.data ?? []);
  }

  // Orders of the selected period; the chip numbers do not change with the period.
  const scoped = rows.filter((order) => isInPeriod(order, period));
  // Browser page; it returns to the first page whenever the chip, the search text or the period changes.
  const pageKey = `${chip}|${search}|${period}`;
  const [lastPageKey, setLastPageKey] = useState(pageKey);
  if (pageKey !== lastPageKey) {
    setLastPageKey(pageKey);
    setPage(1);
  }
  const pageCount = Math.max(1, Math.ceil(scoped.length / table.pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * table.pageSize;
  const visible = scoped.slice(firstIndex, firstIndex + table.pageSize);

  // Numbers of the chips: the counts of the backend and the length of the review list.
  const chipCounts = { ...buildOrderCounts(counts), review: reviewRows.length };

  // Number of the order whose detail panel is open, and id of the payment whose refund form is open.
  const [openNumber, setOpenNumber] = useState(null);
  const [reviewFormId, setReviewFormId] = useState(null);
  // Result message of the last action.
  const { notice, show } = useActionNotice();
  // One mutation per kind of control, so a status change, an order refund and a payment refund never block each other.
  const statusMutation = useAdminMutation();
  const refundMutation = useAdminMutation();
  const reviewMutation = useAdminMutation();

  // Open the detail panel of an order or close it with a second press.
  const toggleDetail = (number) => {
    refundMutation.reset();
    setOpenNumber((current) => (current === number ? null : number));
  };

  // Move an order to a new status and report the result; the numbers reload quietly afterwards.
  const changeStatus = async (order, nextStatus) => {
    const result = await statusMutation.run(() => setAdminShopOrderStatus({ number: order.number, status: nextStatus }));
    if (!result.ok) {
      show('error', result.error || adminSharedText.fallbackError);
      return false;
    }
    setRows((current) => replaceOrder(current, result.value));
    show('success', nextStatus === 'cancelled' ? messages.cancelled(order) : messages.status(order, getStatusPresentation(nextStatus).label));
    ordersResource.refresh();
    return true;
  };

  // Refund an order to the card or to locker credit; a refusal stays visible inside the refund form.
  const refundOrder = async (order, { reason, restock }) => {
    const result = await refundMutation.run(() => refundAdminShopOrder({ number: order.number, reason, restock }));
    if (!result.ok) return false;
    setRows((current) => replaceOrder(current, result.value));
    show('success', getPaymentKind(order.paidWith) === 'locker' ? messages.refundedToLocker(order) : messages.refundedToCard(order));
    ordersResource.refresh();
    return true;
  };

  // Open and close the refund form of a payment in review.
  const openReviewForm = (id) => {
    reviewMutation.reset();
    setReviewFormId(id);
  };
  const closeReviewForm = () => {
    reviewMutation.reset();
    setReviewFormId(null);
  };
  // Refund a payment in review and remove it from the list after success; a refusal stays visible inside the form.
  const refundPayment = async (item, { reason }) => {
    const result = await reviewMutation.run(() => refundAdminPayment({ id: item.id, reason }));
    if (!result.ok) return false;
    setReviewRows((current) => current.filter((entry) => entry.id !== item.id));
    setReviewFormId(null);
    show('success', messages.paymentRefunded);
    return true;
  };

  // Download every order that the chip and the period show as a CSV file; no request is sent.
  const exportOrders = () => {
    const exportRows = scoped.map((order) => [
      order.number,
      order.createdAt ? formatRequestedAt(order.createdAt) : '',
      order.memberName,
      order.memberEmail,
      order.itemCount,
      formatMoney(order.total),
      getPaymentPresentation(order.paidWith).label,
      getStatusPresentation(order.status).label,
    ]);
    downloadTextFile(header.exportFileName, buildCsv(header.exportHeader, exportRows));
  };

  return {
    adminView,
    filters,
    chip,
    setChip,
    query,
    setQuery,
    period,
    setPeriod,
    counts: chipCounts,
    visible,
    total: scoped.length,
    page: currentPage,
    setPage,
    pageCount,
    loading: ordersResource.loading,
    error: ordersResource.error,
    reload: ordersResource.reload,
    reviewItems: reviewRows,
    notice,
    openNumber,
    toggleDetail,
    statusBusy: statusMutation.busy,
    changeStatus,
    refundBusy: refundMutation.busy,
    refundError: refundMutation.error,
    refundOrder,
    reviewFormId,
    openReviewForm,
    closeReviewForm,
    reviewBusy: reviewMutation.busy,
    reviewError: reviewMutation.error,
    refundPayment,
    exportOrders,
  };
}
