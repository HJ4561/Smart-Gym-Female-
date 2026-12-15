// Import shared pieces.
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import PanelCard from '../member-shared/PanelCard';
// Import the cart pieces.
import CartLine from './CartLine';
import CheckoutOptions from './CheckoutOptions';
import OrderConfirmation from './OrderConfirmation';
// Import texts and helpers.
import { shopText } from '../../data/member/shop';
import { formatShopAmount } from '../../utils/buildShopModel';

// Panel with the cart lines, the promo code, the pickup choice, the estimated totals and the order button.
// After an order was placed it shows the confirmation of that order instead.
export default function LockerCart({ cart, checkout }) {
  // Read the texts and icons of the panel.
  const { title, emptyMessage, clearLabel, loadError, retryLabel, retryIcon: RetryIcon } = shopText.cart;
  const { icon: PromoIcon, label: promoLabel, placeholder: promoPlaceholder, applyLabel, applyingLabel, removeLabel: removePromoLabel, applied } = shopText.promo;
  const { subtotal: subtotalLabel, discount: discountLabel, vat: vatLabel, total: totalLabel, estimateNote } = shopText.totals;
  const { placeLabel, placingLabel } = shopText.order;
  const lines = cart.cart.items;
  const { totals, promo } = checkout;

  // A placed order replaces the whole panel content.
  if (checkout.order) {
    return (
      <PanelCard id="locker-cart">
        <OrderConfirmation order={checkout.order} onDismiss={checkout.dismissOrder} />
      </PanelCard>
    );
  }

  // Render the heading, the notice, the lines and the order area.
  return (
    <PanelCard id="locker-cart" className="flex flex-col gap-3">
      <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>

      {/* Sentence of the backend when a cart request was refused. */}
      {cart.notice && (
        <p role="alert" className="rounded-xl bg-red-50 p-2.5 text-[11px] font-semibold text-red-700">
          {cart.notice.message}
        </p>
      )}

      {/* A cart that could not be loaded offers a retry and blocks the ordering. */}
      {cart.status === 'error' && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-red-50 p-2.5 text-[11px] font-semibold text-red-700">
          <span>{loadError}</span>
          <Button type="button" size="xs" variant="dark" onClick={cart.reload} icon={<RetryIcon aria-hidden="true" />}>
            {retryLabel}
          </Button>
        </div>
      )}

      {cart.status === 'loading' && lines.length === 0 && (
        <p className="flex items-center justify-center gap-2 rounded-xl bg-alabaster p-3 text-[11px] text-muted">
          <Spinner className="size-3.5 text-gold" />
        </p>
      )}

      {cart.status === 'ready' && lines.length === 0 && <p className="rounded-xl bg-alabaster p-3 text-center text-[11px] text-muted">{emptyMessage}</p>}

      {lines.length > 0 && (
        <>
          <ul className="flex flex-col gap-1.5">
            {lines.map((line) => (
              <CartLine key={line.id} line={line} busy={cart.busy} onIncrease={cart.increase} onDecrease={cart.decrease} onRemove={cart.remove} />
            ))}
          </ul>
          <button type="button" onClick={cart.clear} disabled={cart.busy} className="self-start text-[11px] font-bold text-gold-deep hover:underline disabled:cursor-not-allowed disabled:opacity-50">
            {clearLabel}
          </button>

          {/* Promo code: the server only previews it, so the applied code lives in the page. */}
          <div className="flex flex-col gap-1.5 border-t border-gold-soft/70 pt-3">
            {promo ? (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-emerald-50 p-2.5 text-[11px] font-semibold text-emerald-700">
                <PromoIcon aria-hidden="true" className="size-3.5 shrink-0" />
                <span>{applied(promo.code, promo.percent)}</span>
                {promo.description && <span className="font-normal">{promo.description}</span>}
                <button type="button" onClick={checkout.removePromo} className="ml-auto font-bold text-gold-deep hover:underline">
                  {removePromoLabel}
                </button>
              </p>
            ) : (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  maxLength={30}
                  autoComplete="off"
                  value={checkout.promoInput}
                  onChange={(event) => checkout.setPromoInput(event.target.value)}
                  placeholder={promoPlaceholder}
                  aria-label={promoLabel}
                  disabled={checkout.promoBusy}
                  className="h-8 min-w-0 flex-1 rounded-full border border-charcoal/15 bg-white px-3 text-xs placeholder:text-muted/60 hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
                />
                <Button type="button" size="sm" variant="dark" onClick={checkout.applyPromoCode} disabled={checkout.promoBusy || checkout.promoInput.trim() === ''} icon={checkout.promoBusy ? <Spinner className="size-3.5" /> : undefined}>
                  {checkout.promoBusy ? applyingLabel : applyLabel}
                </Button>
              </div>
            )}
            {checkout.promoError && (
              <p role="alert" className="text-[11px] font-semibold text-red-700">
                {checkout.promoError}
              </p>
            )}
          </div>

          <CheckoutOptions delivery={checkout.delivery} onDeliveryChange={checkout.setDelivery} notes={checkout.notes} onNotesChange={checkout.setNotes} disabled={checkout.placing} />

          {/* Estimated totals; the real amounts arrive with the order. */}
          <dl className="flex flex-col gap-1 border-t border-gold-soft/70 pt-3 text-[11px]">
            <div className="flex justify-between gap-2">
              <dt className="text-muted">{subtotalLabel}</dt>
              <dd className="font-semibold">{formatShopAmount(totals.subtotal)}</dd>
            </div>
            {promo && (
              <div className="flex justify-between gap-2">
                <dt className="text-muted">{discountLabel}</dt>
                <dd className="font-semibold">− {formatShopAmount(totals.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <dt className="text-muted">{vatLabel}</dt>
              <dd className="font-semibold">{formatShopAmount(totals.vat)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <dt className="font-bold">{totalLabel}</dt>
              <dd className="text-base font-extrabold">{formatShopAmount(totals.total)}</dd>
            </div>
          </dl>
          <p className="text-[10px] text-muted">{estimateNote}</p>

          {/* The server reports order problems here, for example a stock shortage. */}
          {checkout.error && (
            <p role="alert" className="flex items-start gap-1.5 rounded-xl bg-red-50 p-2.5 text-[11px] font-semibold text-red-700">
              {checkout.error}
            </p>
          )}

          <Button type="button" size="sm" onClick={checkout.placeOrder} disabled={checkout.placing || cart.busy || cart.status !== 'ready'} icon={checkout.placing ? <Spinner className="size-3.5" /> : undefined} className="w-full sm:w-auto sm:self-end">
            {checkout.placing ? placingLabel : placeLabel}
          </Button>
        </>
      )}
    </PanelCard>
  );
}
