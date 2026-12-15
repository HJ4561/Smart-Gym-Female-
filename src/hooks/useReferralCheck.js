// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API call, the error type and the texts.
import { checkReferralCode } from '../api/registration.api';
import { ApiError } from '../api/httpClient';
import { referralText } from '../data/join';

// State of a referral code that has not been checked.
const IDLE = { status: 'idle', referrerName: '', message: '' };

// Check an optional referral code with the backend and keep the result.
// The status is idle, checking, valid, invalid or error; only the answer of the latest check is ever shown.
export function useReferralCheck() {
  // Result of the latest check.
  const [state, setState] = useState(IDLE);
  // Controller of the check that is running and a counter that tells which check is the latest.
  const controllerRef = useRef(null);
  const latestRef = useRef(0);
  // True while the component is mounted, so an answer that arrives after it was left is ignored.
  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Ask the backend whether the code is valid; an empty code makes no call.
  const check = useCallback(async (code) => {
    const clean = typeof code === 'string' ? code.trim() : '';
    if (clean === '') return;
    // A new check replaces the one that is still running.
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    latestRef.current += 1;
    const ticket = latestRef.current;
    setState({ status: 'checking', referrerName: '', message: '' });
    // Tell whether this check is still the one whose answer counts.
    const isLatest = () => mountedRef.current && ticket === latestRef.current;
    try {
      const answer = await checkReferralCode(clean, { signal: controller.signal });
      if (!isLatest()) return;
      if (answer?.valid === true) {
        setState({ status: 'valid', referrerName: typeof answer.referrer_first_name === 'string' ? answer.referrer_first_name : '', message: '' });
      } else {
        // An answer that does not say the code is valid cannot be trusted.
        setState({ status: 'error', referrerName: '', message: referralText.errors.unavailable });
      }
    } catch (error) {
      if (error?.name === 'AbortError' || !isLatest()) return;
      // The backend sentence is shown when there is one; a failure that never reached the server gets the own text.
      const sentence = error instanceof ApiError && error.status !== 0 ? error.detail : '';
      if (error instanceof ApiError && error.status === 404) {
        setState({ status: 'invalid', referrerName: '', message: sentence || referralText.errors.invalid });
      } else {
        setState({ status: 'error', referrerName: '', message: sentence || referralText.errors.unavailable });
      }
    }
  }, []);

  // Forget the result and cancel a running check; it is called when the member edits the code.
  const reset = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    latestRef.current += 1;
    setState(IDLE);
  }, []);

  return { ...state, check, reset };
}
