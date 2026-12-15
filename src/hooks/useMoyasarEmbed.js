// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the Moyasar settings and the loaders of the external files.
import { moyasarConfig } from '../config/moyasarConfig';
import { loadScript, loadStylesheet } from '../utils/loadExternalAsset';

// Load the official Moyasar payment form into the element that matches the configured selector.
// The payment block is the one returned by the backend and must be passed through unchanged.
// callbackPath is the page Moyasar sends the member back to; onCompleted receives the payment id before any redirect happens.
export function useMoyasarEmbed({ payment, callbackPath, onCompleted }) {
  // Form state: loading, ready or error.
  const [status, setStatus] = useState('loading');
  // Counter that is increased to load the form again.
  const [attempt, setAttempt] = useState(0);
  // Always points at the latest completion handler, so a new function never forces the form to be drawn again.
  const completedRef = useRef(onCompleted);

  // Keep the reference in step with the handler that the caller passed in.
  useEffect(() => {
    completedRef.current = onCompleted;
  }, [onCompleted]);

  // Initialise the form whenever a new payment block arrives.
  useEffect(() => {
    // Set when the effect is cleaned up, so a late answer never touches a form that is gone.
    let cancelled = false;
    setStatus('loading');
    // Find the element that hosts the form.
    const getHost = () => document.querySelector(moyasarConfig.formSelector);

    // Load the stylesheet and the script together.
    Promise.all([loadStylesheet(moyasarConfig.styleUrl), loadScript(moyasarConfig.scriptUrl)])
      .then(() => {
        if (cancelled) return;
        // Empty the host first so a form is never drawn twice.
        const host = getHost();
        if (host) host.innerHTML = '';
        window.Moyasar.init({
          element: moyasarConfig.formSelector,
          // Amount in halalas, taken from the backend.
          amount: payment.amount,
          currency: payment.currency,
          description: payment.description,
          publishable_api_key: payment.publishable_key,
          // Moyasar sends the member back here after the payment, with the payment id in the address.
          callback_url: `${window.location.origin}${callbackPath}`,
          methods: moyasarConfig.methods,
          supported_networks: moyasarConfig.supportedNetworks,
          // The metadata must be passed through unchanged; the backend checks it.
          metadata: payment.metadata,
          // Record the payment id before any 3-D Secure redirect so it is linked even if the member never returns.
          // A failed link request must not block the redirect: the result page and the webhook verify the payment anyway.
          // Moyasar requires an async function here; a plain arrow that returns a promise is rejected.
          on_completed: async (completed) => {
            try {
              await completedRef.current?.(completed.id);
            } catch {
              // Ignore the failure so the 3-D Secure redirect is never blocked.
            }
          },
        });
        setStatus('ready');
      })
      .catch(() => {
        // The library could not be loaded; the interface offers a retry button.
        if (!cancelled) setStatus('error');
      });

    // Remove the form when the step closes.
    return () => {
      cancelled = true;
      const host = getHost();
      if (host) host.innerHTML = '';
    };
  }, [payment, callbackPath, attempt]);

  // Allow the interface to offer a retry button when the library could not be loaded.
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return { status, retry };
}
