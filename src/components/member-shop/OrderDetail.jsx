// Import shared pieces.
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
// Import the texts and the helpers.
import { shopText } from '../../data/member/shop';
import { formatShopAmount } from '../../utils/buildShopModel';
import { formatSessionMoment } from '../../utils/formatSessionTime';

// Detail block under an order row: its items, the amounts, the note and the moments that exist.
// "entry" is { status, order } as kept by the order list; onRetry loads the detail again after a failure.
export default function OrderDetail({ entry, onRetry }) {
  // Read the texts of the block.
  const { loadingLabel, errorMessage, retryLabel, lineText, subtotal, discount, promoPrefix, vat, total, notesLabel, created, ready, completed } = shopText.detail;

  // Show a spinner while the detail loads.
  if (!entry || entry.status === 'loading') {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-alabaster p-2.5 text-[11px] text-muted">
        <Spinner className="size-3.5 text-gold" />
        {loadingLabel}
      </p>
    );
  }

  // Show a short error line with a retry button when the load failed.
  if (entry.status === 'error') {
    return (
      <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-red-50 p-2.5 text-[11px] font-semibold text-red-700">
        <span>{errorMessage}</span>
        <Button type="button" size="xs" variant="dark" onClick={onRetry}>
          {retryLabel}
        </Button>
      </div>
    );
  }

  // Moments of the order that exist, shown on the clock of the gym.
  const { order } = entry;
  const moments = [
    [created, order.createdAt],
    [ready, order.readyAt],
    [completed, order.completedAt],
  ].filter(([, value]) => formatSessionMoment(value) !== '');

  // Render the items, the amounts, the note and the moments.
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-alabaster p-2.5 text-[11px]">
      <ul className="flex flex-col gap-1">
        {order.items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-2">
            <span className="min-w-0 font-semibold">{item.name}</span>
            <span className="text-muted">{lineText(formatShopAmount(item.unitPrice), item.quantity, formatShopAmount(item.lineTotal))}</span>
          </li>
        ))}
      </ul>
      <dl className="flex flex-col gap-0.5 border-t border-gold-soft/70 pt-2">
        <div className="flex justify-between gap-2">
          <dt className="text-muted">{subtotal}</dt>
          <dd className="font-semibold">{formatShopAmount(order.subtotal)}</dd>
        </div>
        {order.discount > 0 && (
          <div className="flex justify-between gap-2">
            <dt className="text-muted">{order.promoCode ? `${discount} (${promoPrefix} ${order.promoCode})` : discount}</dt>
            <dd className="font-semibold">− {formatShopAmount(order.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-2">
          <dt className="text-muted">{vat}</dt>
          <dd className="font-semibold">{formatShopAmount(order.tax)}</dd>
        </div>
        <div className="flex justify-between gap-2 text-xs">
          <dt className="font-bold">{total}</dt>
          <dd className="font-extrabold">{formatShopAmount(order.total)}</dd>
        </div>
      </dl>
      {order.notes && (
        <p>
          <span className="text-muted">{notesLabel}: </span>
          {order.notes}
        </p>
      )}
      {moments.length > 0 && (
        <ul className="flex flex-wrap gap-x-3 gap-y-0.5 text-muted">
          {moments.map(([label, value]) => (
            <li key={label}>
              {label}: {formatSessionMoment(value)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
