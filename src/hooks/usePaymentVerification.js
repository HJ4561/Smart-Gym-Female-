// Import React helpers.
import { useCallback, useEffect, useState } from 'react';
// Import the API calls.
import { verifyMoyasarPayment } from '../api/payments.api';
import { getRegistrationStatus } from '../api/registration.api';

// Time between two checks while the payment is still pending.
const POLL_INTERVAL_MS = 3000;
// Number of extra checks before the page asks the member to check again.
const MAX_POLLS = 5;

// Translate a backend answer into the phase shown on the page.
// Paid and failed are final. A pending, missing or empty status keeps the payment waiting. Any other text, such as a payment
// flagged for a manual check, is final too: a person has to act, so polling again would never change the outcome.
function toPhase(result, finalAttempt) {
  const status = result.payment_status;
  if (status === 'paid') return 'paid';
  if (status === 'failed') return 'failed';
  if (typeof status === 'string' && status.trim() !== '' && status !== 'pending') return 'review';
  return finalAttempt ? 'timeout' : 'pending';
}

// Verify a payment with the backend after Moyasar sends the member back, polling while it is still pending.
// The status written in the address is ignored because anyone can edit it; only the backend answer counts.
export function usePaymentVerification(paymentId) {
  // Phase shown on the page and the last backend answer.
  const [state, setState] = useState({ phase: paymentId ? 'verifying' : 'missing', result: null, error: null });
  // Counter that is increased to start the whole verification again.
  const [attempt, setAttempt] = useState(0);

  // Run the verification, repeating it every few seconds while the payment is pending.
  useEffect(() => {
    if (!paymentId) return undefined;
    let cancelled = false;
    let timer;

    const check = async (poll) => {
      try {
        const result = await verifyMoyasarPayment(paymentId);
        if (cancelled) return;
        const phase = toPhase(result, poll >= MAX_POLLS);
        setState({ phase, result, error: null });
        if (phase === 'pending') timer = setTimeout(() => check(poll + 1), POLL_INTERVAL_MS);
      } catch (error) {
        if (cancelled) return;
        // Status 0 (no connection) and 503 (Moyasar unreachable) can be retried; everything else is a real error.
        const retryable = error.status === 0 || error.status === 503;
        setState({ phase: retryable ? 'unreachable' : 'error', result: null, error });
      }
    };

    setState({ phase: 'verifying', result: null, error: null });
    check(0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [paymentId, attempt]);

  // Verify again from the start.
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  // Read the signup status once, without asking Moyasar; used by the "Check again" button.
  const checkStatus = useCallback(async () => {
    const registrationId = state.result?.id;
    // Without a signup id the only option is to verify again.
    if (!registrationId) return retry();
    try {
      const result = await getRegistrationStatus(registrationId);
      setState({ phase: toPhase(result, true), result, error: null });
    } catch (error) {
      setState({ phase: 'unreachable', result: null, error });
    }
    return undefined;
  }, [state.result, retry]);

  return { ...state, retry, checkStatus };
}
