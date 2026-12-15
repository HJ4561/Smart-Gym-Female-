// Import shared pieces.
import Button from '../ui/Button';
import StatusPill from '../member-shared/StatusPill';
// Import the routes, the texts and the helpers.
import { buildCheckoutPath, buildShopOrdersPath } from '../../constants/routes';
import { shopText } from '../../data/member/shop';
import { formatShopAmount } from '../../utils/buildShopModel';

// Card that replaces the cart after an order was placed; every number comes from the answer of the backend.
export default function OrderConfirmation({ order, onDismiss }) {
  // Read the texts and the icons of the card.
  const { icon: Icon, title, numberLabel, itemsTitle, subtotal, discount, vat, total, pickupLabel, reservedNote, payLabel, payIcon: PayIcon, ordersLabel, ordersIcon: OrdersIcon, continueLabel } = shopText.confirmation;

  // Render the order number, the lines, the amounts, the pickup place and the buttons.
  return (
    <div className="flex flex-col gap-3" role="status">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold sm:text-base">
          <Icon aria-hidden="true" className="size-4 text-emerald-600" />
          {title}
        </h2>
        <StatusPill tone={order.tone}>{order.statusLabel}</StatusPill>
      </div>

      <p className="text-xs">
        <span className="text-muted">{numberLabel}: </span>
        <span className="font-extrabold">{order.number}</span>
      </p>

      <section aria-label={itemsTitle}>
        <ul className="flex flex-col gap-1">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-2 rounded-lg bg-alabaster px-2.5 py-1.5 text-[11px]">
              <span className="min-w-0 truncate">
                {item.name} × {item.quantity}
              </span>
              <span className="font-bold">{formatShopAmount(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
      </section>

      <dl className="flex flex-col gap-1 border-t border-gold-soft/70 pt-2.5 text-[11px]">
        <div className="flex justify-between gap-2">
          <dt className="text-muted">{subtotal}</dt>
          <dd className="font-semibold">{formatShopAmount(order.subtotal)}</dd>
        </div>
        {order.discount > 0 && (
          <div className="flex justify-between gap-2">
            <dt className="text-muted">{discount}</dt>
            <dd className="font-semibold">− {formatShopAmount(order.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-2">
          <dt className="text-muted">{vat}</dt>
          <dd className="font-semibold">{formatShopAmount(order.tax)}</dd>
        </div>
        <div className="flex justify-between gap-2 text-xs">
          <dt className="font-bold">{total}</dt>
          <dd className="text-base font-extrabold">{formatShopAmount(order.total)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted">{pickupLabel}</dt>
          <dd className="font-semibold">{order.pickupText}</dd>
        </div>
      </dl>

      <p className="rounded-xl bg-gold-soft/60 p-2.5 text-[11px] font-semibold">{reservedNote}</p>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button to={buildCheckoutPath({ purpose: 'shop_order', id: order.number })} size="sm" icon={<PayIcon aria-hidden="true" />}>
          {payLabel}
        </Button>
        <Button to={buildShopOrdersPath()} onClick={onDismiss} size="sm" variant="soft" icon={<OrdersIcon aria-hidden="true" />}>
          {ordersLabel}
        </Button>
        <button type="button" onClick={onDismiss} className="text-[11px] font-bold text-gold-deep hover:underline sm:ml-auto">
          {continueLabel}
        </button>
      </div>
    </div>
  );
}
