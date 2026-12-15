// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API calls, the cart helpers and the texts.
import { addToCart, clearCart, getCart, removeCartLine, setCartLineQuantity } from '../api/shop.api';
import { EMPTY_CART, getShopErrorMessage } from '../utils/buildShopModel';
import { shopText } from '../data/member/shop';
import { t as tr } from '../i18n/translate';

// Own the cart of the member: it lives on the server, so every answer replaces the local copy.
export function useShopCart() {
  // The cart as the server last reported it.
  const [cart, setCart] = useState(EMPTY_CART);
  // State of the first load: "loading", "ready" or "error"; a failed load never blocks the catalogue.
  const [status, setStatus] = useState('loading');
  // True while a cart request runs; every cart control is disabled meanwhile.
  const [busy, setBusy] = useState(false);
  // Message of the last refused request, or null.
  const [notice, setNotice] = useState(null);
  // Controller of the load that is running, so a newer load cancels the older one.
  const controllerRef = useRef(null);
  // Guards against a second press in the same moment, before the interface has re-rendered.
  const runningRef = useRef(false);
  // Becomes true once a cart has been read, so later loads can run quietly.
  const loadedRef = useRef(false);

  // Read the cart from the server; a quiet load keeps the status as it is and reports whether a cart was read.
  const loadCart = useCallback(async ({ quiet = false } = {}) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    if (!quiet) setStatus('loading');
    try {
      const next = await getCart({ signal: controller.signal });
      if (controller.signal.aborted) return false;
      // An answer that is not a cart counts as a failed load.
      if (!next) throw new Error(tr('The cart answer is not readable.'));
      loadedRef.current = true;
      setCart(next);
      setStatus('ready');
      return true;
    } catch (error) {
      if (controller.signal.aborted || error?.name === 'AbortError') return false;
      if (!quiet) setStatus('error');
      return false;
    }
  }, []);

  // Load the cart when the shop opens and cancel the request when it closes.
  useEffect(() => {
    loadCart();
    return () => controllerRef.current?.abort();
  }, [loadCart]);

  // Run one cart request at a time; presses that arrive while a request runs are ignored.
  const run = useCallback(
    async (task) => {
      if (runningRef.current) return;
      runningRef.current = true;
      setBusy(true);
      try {
        const answer = await task();
        if (answer) {
          setCart(answer);
          setStatus('ready');
          setNotice(null);
        } else if (await loadCart({ quiet: true })) {
          // An answer that is not a cart is replaced by the cart of the server.
          setNotice(null);
        } else {
          setNotice({ status: 'error', message: shopText.cart.reloadError });
        }
      } catch (error) {
        if (error?.name !== 'AbortError') setNotice({ status: 'error', message: getShopErrorMessage(error, shopText.cart.actionError) });
      } finally {
        runningRef.current = false;
        setBusy(false);
      }
    },
    [loadCart],
  );

  // Total quantity of a product over all its cart lines.
  const quantityOf = useCallback(
    (productId) => cart.items.filter((line) => String(line.product.id) === String(productId)).reduce((sum, line) => sum + line.quantity, 0),
    [cart],
  );

  // Add one piece of a product.
  const add = useCallback((productId) => run(() => addToCart({ productId, quantity: 1 })), [run]);
  // Raise the quantity of a line by one.
  const increase = useCallback((line) => run(() => setCartLineQuantity({ itemId: line.id, quantity: line.quantity + 1 })), [run]);
  // Lower the quantity of a line by one; the server removes the line at zero.
  const decrease = useCallback((line) => run(() => setCartLineQuantity({ itemId: line.id, quantity: Math.max(0, line.quantity - 1) })), [run]);
  // Remove a line completely.
  const remove = useCallback((line) => run(() => removeCartLine(line.id)), [run]);
  // Empty the cart.
  const clear = useCallback(() => run(() => clearCart()), [run]);

  // Load the cart again; it runs quietly once a cart was read, so the panel does not flash.
  const reload = useCallback(() => loadCart({ quiet: loadedRef.current }), [loadCart]);
  // Empty the local cart after an order and read the real cart again quietly.
  const reset = useCallback(() => {
    setCart(EMPTY_CART);
    setNotice(null);
    return loadCart({ quiet: true });
  }, [loadCart]);

  // Expose the state and the actions.
  return { cart, status, busy, notice, quantityOf, add, increase, decrease, remove, clear, reload, reset };
}
