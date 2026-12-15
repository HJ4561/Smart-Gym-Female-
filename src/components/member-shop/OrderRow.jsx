// Import shared pieces.
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import StatusPill from '../member-shared/StatusPill';
import OrderDetail from './OrderDetail';
// Import the routes, the texts and the helpers.
import { buildCheckoutPath } from '../../constants/routes';
import { shopText } from '../../data/member/shop';
import { formatShopAmount } from '../../utils/buildShopModel';
import { formatSessionMoment } from '../../utils/formatSessionTime';

// One order of the member: number, date, status, items, total and pickup place with its actions.
// The cancel button needs a second press (Confirm cancel) because a cancelled order cannot be restored.
export default function OrderRow({ order, open, detail, confirming, cancelling, cancelDisabled, onToggle, onRetryDetail, onAskCancel, onKeep, onConfirmCancel }) {
  // Read the texts of the row.
  const { itemSingular, itemsSuffix, detailsLabel, hideDetailsLabel, payLabel, cancelLabel, confirmCancelLabel, keepLabel, cancellingLabel, collectAtDesk } = shopText.orders;
  const isPending = order.status === 'pending';
  const isReady = order.status === 'ready';
  // A ready order tells where to collect it: the locker number or the front desk.
  const collectText = order.lockerNumber ? order.pickupText : collectAtDesk;

  // Render the row; on a phone the parts stack into a card.
  return (
    <li className="flex flex-col gap-2 rounded-2xl bg-white p-3 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-extrabold sm:text-sm">{order.number}</p>
          <p className="text-[10px] text-muted">{formatSessionMoment(order.createdAt)}</p>
        </div>
        <StatusPill tone={order.tone}>{order.statusLabel}</StatusPill>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px]">
        <span className="text-muted">
          {order.itemCount} {order.itemCount === 1 ? itemSingular : itemsSuffix} · {order.pickupText}
        </span>
        <span className="text-sm font-extrabold">{formatShopAmount(order.total)}</span>
      </div>

      {isReady && <p className="text-[11px] font-bold">{collectText}</p>}

      <div className="flex flex-wrap items-center gap-1.5">
        <Button type="button" size="xs" variant="soft" onClick={() => onToggle(order)} aria-expanded={open}>
          {open ? hideDetailsLabel : detailsLabel}
        </Button>
        {isPending && (
          <Button to={buildCheckoutPath({ purpose: 'shop_order', id: order.number })} size="xs">
            {payLabel}
          </Button>
        )}
        {isPending && !confirming && (
          <Button type="button" size="xs" variant="light" onClick={() => onAskCancel(order)} disabled={cancelDisabled}>
            {cancelLabel}
          </Button>
        )}
        {isPending && confirming && (
          <>
            <Button type="button" size="xs" variant="dark" onClick={() => onConfirmCancel(order)} disabled={cancelling} icon={cancelling ? <Spinner className="size-3" /> : undefined}>
              {cancelling ? cancellingLabel : confirmCancelLabel}
            </Button>
            <button type="button" onClick={onKeep} disabled={cancelling} className="text-[11px] font-bold text-gold-deep hover:underline disabled:opacity-50">
              {keepLabel}
            </button>
          </>
        )}
      </div>

      {open && <OrderDetail entry={detail} onRetry={() => onRetryDetail(order)} />}
    </li>
  );
}
