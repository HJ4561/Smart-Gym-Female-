// Import shared pieces.
import AsyncState from '../ui/AsyncState';
import FilterToolbar from '../ui/FilterToolbar';
import StatusPill from '../member-shared/StatusPill';
import PanelCard from '../member-shared/PanelCard';
import OrderRow from './OrderRow';
// Import the hooks, the texts and the class merging helper.
import { useMemberOrders } from '../../hooks/useMemberOrders';
import { useMemberOrderList } from '../../hooks/useMemberOrderList';
import { shopText } from '../../data/member/shop';
import { chipOptions } from '../../utils/filterOptions';
import { cn } from '../../utils/cn';

// Shared empty list used while the orders are still loading, so the hook receives a stable value.
const NO_ORDERS = [];
// Shared look of the previous and next buttons.
const stepClass = 'rounded-full bg-alabaster px-3 py-1.5 text-[11px] font-semibold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50';

// The orders of the member: status chips, the notice, the rows and the paging.
export default function OrderList() {
  // Load the orders and own the chip, the page, the details and the cancel flow.
  const { data, loading, error, reload, refresh } = useMemberOrders();
  const list = useMemberOrderList(data ?? NO_ORDERS, refresh);
  // Read the texts of the list.
  const { filterName, chips, emptyMessage, loadingLabel, errorMessage, paginationLabel, previous, next, pageOf } = shopText.orders;

  // Render the loading and error states around the list.
  return (
    <AsyncState loading={loading} error={error} onRetry={reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
      <div className="flex flex-col gap-3">
        <FilterToolbar look="member" filters={[{ id: 'status', label: filterName, value: list.chip, onChange: list.changeChip, options: chipOptions(chips, list.counts) }]} />

        {/* Result of the last cancel request. */}
        {list.notice && (
          <p role={list.notice.status === 'error' ? 'alert' : 'status'} className={cn('rounded-xl p-2.5 text-[11px] font-semibold', list.notice.status === 'error' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700')}>
            {list.notice.message}
          </p>
        )}

        {list.total === 0 ? (
          <PanelCard className="p-8 text-center text-[11px] text-muted sm:text-xs">{emptyMessage}</PanelCard>
        ) : (
          <ul className="flex flex-col gap-2">
            {list.visible.map((order) => (
              <OrderRow
                key={order.number}
                order={order}
                open={list.openNumber === order.number}
                detail={list.details[order.number]}
                confirming={list.confirmNumber === order.number}
                cancelling={list.cancelling === order.number}
                cancelDisabled={list.cancelling !== null}
                onToggle={list.toggleDetail}
                onRetryDetail={list.retryDetail}
                onAskCancel={list.askCancel}
                onKeep={list.keepOrder}
                onConfirmCancel={list.confirmCancel}
              />
            ))}
          </ul>
        )}

        {list.pageCount > 1 && (
          <nav aria-label={paginationLabel} className="flex items-center justify-center gap-2">
            <button type="button" disabled={list.page <= 1} onClick={() => list.setPage(list.page - 1)} className={stepClass}>
              {previous}
            </button>
            <StatusPill tone="neutral">{pageOf(list.page, list.pageCount)}</StatusPill>
            <button type="button" disabled={list.page >= list.pageCount} onClick={() => list.setPage(list.page + 1)} className={stepClass}>
              {next}
            </button>
          </nav>
        )}
      </div>
    </AsyncState>
  );
}
