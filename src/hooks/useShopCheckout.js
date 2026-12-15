// Import React helpers.
import { useCallback, useMemo, useRef, useState } from 'react';
// Import the API calls, the helpers and the texts.
import { applyPromo, placeOrder as sendOrder } from '../api/shop.api';
import { estimateTotals, getShopErrorMessage } from '../utils/buildShopModel';
import { shopText } from '../data/member/shop';

// Own the checkout of the cart: the pickup choice, the note, the promo code and the placed order.
// "cart" is the cart data and "busy" tells that a cart request runs; onPlaced runs after an order was created and onStockChanged after the server reported a stock problem.
export function useShopCheckout({ cart, busy = false, onPlaced, onStockChanged }) {
  // Pickup choice and the optional note.
  const [delivery, setDelivery] = useState(shopText.pickup.locker.id);
  const [notes, setNotes] = useState('');
  // Text of the promo field and the code the server accepted; the server stores nothing, so the code only lives here.
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState(null);
  const [promoBusy, setPromoBusy] = useState(false);
  const [promoError, setPromoError] = useState('');
  // State of the order request and the order that was created.
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);
  // Guards against a second press in the same moment, before the interface has re-rendered.
  const promoRunning = useRef(false);
  const placeRunning = useRef(false);

  // Estimated totals; they are recalculated whenever the cart or the promo changes.
  const totals = useMemo(() => estimateTotals({ subtotal: cart.subtotal, percent: promo?.percent ?? 0, vatRate: shopText.vatRate }), [cart.subtotal, promo]);

  // Ask the server whether the typed code is valid; a refused code keeps no code at all.
  const applyPromoCode = useCallback(async () => {
    const code = promoInput.trim();
    if (!code || promoRunning.current) return;
    promoRunning.current = true;
    setPromoBusy(true);
    setPromoError('');
    try {
      setPromo(await applyPromo(code));
    } catch (failure) {
      if (failure?.name === 'AbortError') return;
      setPromo(null);
      setPromoError(getShopErrorMessage(failure, shopText.promo.error));
    } finally {
      promoRunning.current = false;
      setPromoBusy(false);
    }
  }, [promoInput]);

  // Forget the applied code.
  const removePromo = useCallback(() => {
    setPromo(null);
    setPromoInput('');
    setPromoError('');
  }, []);

  // Place the order; it does nothing for an empty cart, while a request runs or while the cart is being changed.
  const placeOrder = useCallback(async () => {
    if (cart.items.length === 0 || busy || placeRunning.current) return;
    placeRunning.current = true;
    setPlacing(true);
    setError('');
    try {
      const created = await sendOrder({ deliveryMethod: delivery, promoCode: promo?.code ?? '', notes });
      setOrder(created);
      setPromo(null);
      setPromoInput('');
      setPromoError('');
      setNotes('');
      onPlaced?.(created);
    } catch (failure) {
      if (failure?.name === 'AbortError') return;
      setError(getShopErrorMessage(failure, shopText.order.error));
      // A rejected promo code is dropped so the order is never sent with it again.
      if (failure?.status === 400 && promo && /promo|رمز الخصم/i.test(failure?.detail ?? '')) removePromo();
      // A stock problem means the catalogue and the cart are out of date.
      if (failure?.status === 409) onStockChanged?.();
    } finally {
      placeRunning.current = false;
      setPlacing(false);
    }
  }, [cart.items.length, busy, delivery, promo, notes, onPlaced, onStockChanged, removePromo]);

  // Close the confirmation card.
  const dismissOrder = useCallback(() => setOrder(null), []);

  // Expose the state and the actions.
  return { delivery, notes, promoInput, promo, promoBusy, promoError, placing, error, order, totals, setDelivery, setNotes, setPromoInput, applyPromoCode, removePromo, placeOrder, dismissOrder };
}
