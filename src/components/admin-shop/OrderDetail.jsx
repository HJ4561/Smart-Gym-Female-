// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import Drawer from '../ui/Drawer';
import AsyncState from '../ui/AsyncState';
import StatusPill from '../member-shared/StatusPill';
import ConfirmStep from '../admin-shared/ConfirmStep';
import RefundForm from './RefundForm';
// Import the hook, the texts and the helpers.
import { useShopOrderDetail } from '../../hooks/useShopOrderDetail';
import { adminShopOrdersText } from '../../data/admin/shopOrders';
import { adminShopProductsText } from '../../data/admin/shopProducts';
import { formatMoney } from '../../utils/formatMoney';
import { formatSessionMoment } from '../../utils/formatSessionTime';
import { getPaymentPresentation, getPickupLabel, getStatusPresentation } from '../../utils/buildShopOrderModel';
import { cn } from '../../utils/cn';

// One labelled line of a facts list; nothing is rendered for an empty value and "strong" makes the line stand out, as the total does.
function Fact({ label, value, strong = false }) {
  if (!value) return null;
  return (
    <div className={cn('flex flex-wrap items-baseline justify-between gap-2', strong && 'border-t border-gold/25 pt-1.5 text-xs')}>
      <dt className={strong ? 'font-bold' : 'text-muted'}>{label}</dt>
      <dd className={strong ? 'font-extrabold' : 'font-semibold'}>{value}</dd>
    </div>
  );
}

// Side drawer of one order: who ordered it, how it was paid and where it is picked up, the item lines, the totals, the delivery facts and the buttons that cancel or refund the order.
export default function OrderDetail({ order, shop }) {
  // Read the texts of the drawer.
  const { detail } = adminShopOrdersText;
  const { currency } = adminShopProductsText;
  // Load the detail once.
  const { data, loading, error, reload } = useShopOrderDetail(order.number);
  // Question or form that is open inside the drawer: "cancel", "refund" or nothing.
  const [mode, setMode] = useState('');
  // Money as text with the currency.
  const money = (amount) => `${currency} ${formatMoney(amount)}`;
  // Status, payment method and pickup place of the order, taken from the list row.
  const status = getStatusPresentation(order.status);
  const payment = getPaymentPresentation(order.paidWith);
  const pickup = getPickupLabel(order);
  // Member line under the title: the name and the email, whichever of them is known.
  const memberLine = [order.memberName, order.memberEmail].filter(Boolean).join(' · ');
  // The buttons of the footer depend on the allowed next statuses and the refund flag of the list row.
  const canCancel = order.next.includes('cancelled');
  const canRefund = shop.adminView && order.refundable;

  // Send the cancel request and close the question after success.
  const confirmCancel = async () => {
    if (await shop.changeStatus(order, 'cancelled')) setMode('');
  };
  // Send the refund request and close the form after success.
  const submitRefund = async (values) => {
    if (await shop.refundOrder(order, values)) setMode('');
  };

  // Render the drawer; the refund form opens as a dialog above it, so the drawer hands the keyboard over while it is open.
  return (
    <Drawer
      title={order.number}
      description={memberLine}
      onClose={() => shop.toggleDetail(order.number)}
      locked={shop.statusBusy || shop.refundBusy}
      suspended={mode === 'refund'}
      className="text-[10.5px]"
      footer={(close) => (
        <>
          {canCancel && (
            <Button type="button" size="xs" variant="light" disabled={shop.statusBusy} onClick={() => setMode('cancel')}>
              {detail.cancelLabel}
            </Button>
          )}
          {canRefund && (
            <Button type="button" size="xs" disabled={shop.refundBusy} onClick={() => setMode('refund')}>
              {detail.refundLabel}
            </Button>
          )}
          <Button type="button" size="xs" variant="soft" onClick={close}>
            {detail.closeLabel}
          </Button>
        </>
      )}
    >
      {/* Status, pickup place and payment method of the order. */}
      <div className="flex flex-wrap items-center gap-2">
        <StatusPill tone={status.tone}>{status.label}</StatusPill>
        {pickup && <span className="text-xs font-semibold">{pickup}</span>}
        <StatusPill tone={payment.kind === 'none' ? 'muted' : 'neutral'} icon={payment.icon} className="normal-case tracking-normal">
          {payment.label}
        </StatusPill>
      </div>
      <AsyncState loading={loading} error={error} onRetry={reload} loadingLabel={detail.loadingLabel} errorMessage={detail.errorMessage}>
        {data && (
          <>
            {/* Item lines with the quantity, the SKU, the unit price and the line total. */}
            {data.items.length === 0 ? (
              <p className="text-muted">{detail.items.emptyMessage}</p>
            ) : (
              <ul aria-label={detail.items.title} className="divide-y divide-gold-soft/70 rounded-xl bg-alabaster/70 px-3">
                {data.items.map((line) => (
                  <li key={line.id} className="flex items-start justify-between gap-3 py-2">
                    <div className="min-w-0">
                      <p>
                        <span className="text-xs font-bold">{line.name}</span> <span className="font-semibold text-muted">{detail.items.quantity(line.quantity)}</span>
                      </p>
                      <p className="text-[10px] text-muted">
                        <span className="font-mono">{line.sku}</span> · {money(line.unitPrice)} {detail.items.each}
                      </p>
                    </div>
                    <p className="shrink-0 text-xs font-bold">{money(line.lineTotal)}</p>
                  </li>
                ))}
              </ul>
            )}
            {/* Subtotal, discount, VAT and total. */}
            <dl className="flex flex-col gap-1.5">
              <Fact label={detail.totals.subtotal} value={data.subtotal !== null ? money(data.subtotal) : ''} />
              <Fact label={data.promoCode ? detail.totals.discountWithCode(data.promoCode) : detail.totals.discount} value={data.discount ? money(data.discount) : ''} />
              <Fact label={detail.totals.tax} value={data.tax !== null ? money(data.tax) : ''} />
              <Fact strong label={detail.totals.total} value={data.total !== null ? money(data.total) : ''} />
            </dl>
            {/* Delivery, pickup and time facts of the order. */}
            <dl className="flex flex-col gap-1.5 rounded-xl bg-cream/70 p-3">
              <Fact label={detail.facts.delivery} value={detail.deliveryMethods[data.deliveryMethod] ?? ''} />
              <Fact label={detail.facts.locker} value={data.lockerNumber} />
              <Fact label={detail.facts.facility} value={data.pickupFacility} />
              <Fact label={detail.facts.notes} value={data.notes} />
              <Fact label={detail.facts.created} value={data.createdAt ? formatSessionMoment(data.createdAt) : ''} />
              <Fact label={detail.facts.ready} value={data.readyAt ? formatSessionMoment(data.readyAt) : ''} />
              <Fact label={detail.facts.completed} value={data.completedAt ? formatSessionMoment(data.completedAt) : ''} />
            </dl>
          </>
        )}
      </AsyncState>
      {mode === 'cancel' && (
        <ConfirmStep question={detail.cancelStep.question(order.number)} confirmLabel={detail.cancelStep.confirm} cancelLabel={detail.cancelStep.back} busy={shop.statusBusy} onConfirm={confirmCancel} onCancel={() => setMode('')} />
      )}
      {mode === 'refund' && <RefundForm idPrefix={`refund-${order.number}`} withRestock busy={shop.refundBusy} error={shop.refundError} onSubmit={submitRefund} onCancel={() => setMode('')} />}
    </Drawer>
  );
}
