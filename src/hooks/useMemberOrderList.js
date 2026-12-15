// Import React helpers.
import { useCallback, useMemo, useRef, useState } from 'react';
// Import the API calls, the helpers and the texts.
import { cancelOrder, getOrder } from '../api/shop.api';
import { getOrderGroup, getShopErrorMessage } from '../utils/buildShopModel';
import { shopText } from '../data/member/shop';

// Read the page size and the texts of the order list.
const { pageSize, cancelledNotice, cancelError } = shopText.orders;

// Own the status chip, the page, the opened detail and the cancel flow of the order list.
// "orders" is the list of orders and "refresh" loads it again without a loading flash.
export function useMemberOrderList(orders, refresh) {
  // Selected status chip and page number, starting at 1.
  const [chip, setChip] = useState('all');
  const [page, setPage] = useState(1);
  // Number of the order whose detail is open, and the details that were loaded: { [number]: { status, order } }.
  const [openNumber, setOpenNumber] = useState(null);
  const [details, setDetails] = useState({});
  // Number of the order that waits for the second cancel press, and the one that is being cancelled.
  const [confirmNumber, setConfirmNumber] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  // Result of the last cancel request, or null.
  const [notice, setNotice] = useState(null);
  // Numbers of the details that are being loaded and a lock for the cancel request.
  const loadingDetails = useRef(new Set());
  const cancelRunning = useRef(false);

  // Number of orders behind every chip.
  const counts = useMemo(() => {
    const result = { all: orders.length, pay: 0, progress: 0, done: 0, closed: 0 };
    orders.forEach((order) => {
      const group = getOrderGroup(order.status);
      if (group in result) result[group] += 1;
    });
    return result;
  }, [orders]);

  // Orders behind the selected chip; an order with an unknown status is listed under "All" only.
  const filtered = useMemo(() => (chip === 'all' ? orders : orders.filter((order) => getOrderGroup(order.status) === chip)), [orders, chip]);

  // Pagination: there is always one page, and the current page never exceeds the last one.
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Change the chip and return to the first page.
  const changeChip = useCallback((nextChip) => {
    setChip(nextChip);
    setPage(1);
  }, []);

  // Load the detail of one order once; a failed load can be tried again.
  const loadDetail = useCallback(async (order) => {
    if (loadingDetails.current.has(order.number)) return;
    loadingDetails.current.add(order.number);
    setDetails((current) => ({ ...current, [order.number]: { status: 'loading', order: null } }));
    try {
      const loaded = await getOrder(order.number);
      setDetails((current) => ({ ...current, [order.number]: { status: 'ready', order: loaded } }));
    } catch {
      setDetails((current) => ({ ...current, [order.number]: { status: 'error', order: null } }));
    } finally {
      loadingDetails.current.delete(order.number);
    }
  }, []);

  // Open or close the detail of an order; the detail loads the first time it opens.
  const toggleDetail = useCallback(
    (order) => {
      if (openNumber === order.number) {
        setOpenNumber(null);
        return;
      }
      setOpenNumber(order.number);
      const known = details[order.number];
      if (!known || known.status === 'error') loadDetail(order);
    },
    [openNumber, details, loadDetail],
  );

  // Ask for the second press of the cancel button, or give it up again.
  const askCancel = useCallback((order) => setConfirmNumber(order.number), []);
  const keepOrder = useCallback(() => setConfirmNumber(null), []);

  // Cancel an unpaid order once; afterwards the list is loaded again, also when the server refused.
  const confirmCancel = useCallback(
    async (order) => {
      if (cancelRunning.current) return;
      cancelRunning.current = true;
      setCancelling(order.number);
      setNotice(null);
      try {
        await cancelOrder(order.number);
        setNotice({ status: 'success', message: cancelledNotice(order.number) });
      } catch (failure) {
        if (failure?.name === 'AbortError') return;
        setNotice({ status: 'error', message: getShopErrorMessage(failure, cancelError) });
      } finally {
        // The status of the order changed or was different than expected, so its stored detail is dropped.
        setDetails((current) => {
          const next = { ...current };
          delete next[order.number];
          return next;
        });
        setOpenNumber((current) => (current === order.number ? null : current));
        setConfirmNumber(null);
        refresh();
        cancelRunning.current = false;
        setCancelling(null);
      }
    },
    [refresh],
  );

  // Hide the notice.
  const dismissNotice = useCallback(() => setNotice(null), []);

  // Expose the state and the actions.
  return { chip, changeChip, page: currentPage, pageCount, setPage, counts, visible, total: filtered.length, openNumber, details, toggleDetail, retryDetail: loadDetail, confirmNumber, askCancel, keepOrder, confirmCancel, cancelling, notice, dismissNotice };
}
