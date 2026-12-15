// Import React helpers.
import { useCallback, useEffect, useState } from 'react';
// Import the API call and the phase rule.
import { verifyIntentPayment } from '../api/payments.api';
import { describeIntentPhase } from '../utils/buildPaymentsModel';

// Time between two checks while the payment is still pending.
const POLL_INTERVAL_MS = 3000;
// Number of extra checks before the page asks the member to check again.
const MAX_POLLS = 5;

// Translate a failed request into the phase shown on the page.
// Status 0 (no connection) and 503 (the payment service is unreachable) can be retried; everything else is a real error.
function toErrorPhase(error) {
  return error?.status === 0 || error?.status === 503 ? 'unreachable' : 'error';
}

// Verify a card payment of the member after Moyasar sends the member back, polling while it is still pending.
// The status written in the address is ignored because anyone can edit it; only the backend answer counts.
export function usePaymentResult(paymentId) {
  // Phase shown on the page, the last intent of the backend and the last error.
  const [state, setState] = useState({ phase: paymentId ? 'verifying' : 'missing', intent: null, error: null });
  // Counter that is increased to start the whole verification again.
  const [attempt, setAttempt] = useState(0);

  // Run the verification, repeating it every few seconds while the payment is pending.
  useEffect(() => {
    // Without a payment id there is nothing to verify.
    if (!paymentId) return undefined;
    let cancelled = false;
    let timer;

    // Verify once and schedule the next check while the payment is pending.
    const check = async (poll) => {
      try {
        const intent = await verifyIntentPayment(paymentId);
        if (cancelled) return;
        const phase = describeIntentPhase(intent, poll >= MAX_POLLS);
        setState({ phase, intent, error: null });
        if (phase === 'pending') timer = setTimeout(() => check(poll + 1), POLL_INTERVAL_MS);
      } catch (error) {
        if (cancelled) return;
        setState({ phase: toErrorPhase(error), intent: null, error });
      }
    };

    setState({ phase: 'verifying', intent: null, error: null });
    check(0);
    // Stop the polling when the page closes or the payment id changes.
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [paymentId, attempt]);

  // Verify again from the start.
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  // Verify once more without polling; used by the "Check again" button after the last automatic check.
  const checkAgain = useCallback(async () => {
    if (!paymentId) return;
    setState((current) => ({ ...current, phase: 'verifying', error: null }));
    try {
      const intent = await verifyIntentPayment(paymentId);
      setState({ phase: describeIntentPhase(intent, true), intent, error: null });
    } catch (error) {
      setState({ phase: toErrorPhase(error), intent: null, error });
    }
  }, [paymentId]);

  return { ...state, retry, checkAgain };
}
