// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API calls and the helpers that shape their answers.
import { getPayable } from '../api/billing.api';
import { createCheckout } from '../api/payments.api';
import { getCheckoutErrorMessage } from '../utils/buildPaymentsModel';
import { paymentsText } from '../data/member/payments';
import { t as tr } from '../i18n/translate';

// State of a closed panel.
const IDLE_STATE = { phase: 'idle', target: null, payable: null, intent: null, errorMessage: '' };

// Build a stable key of a target, used to ignore a second opening of the same thing; the months tell two renewals of one plan apart,
// the kind and the date tell the booking of a whole class from the booking of one session, and the chosen company tells a personal invoice from a company invoice.
const keyOf = (target) => `${target.purpose}|${target.id ?? ''}|${target.amount ?? ''}|${target.months ?? ''}|${target.kind ?? ''}|${target.date ?? ''}|${target.businessCustomerId ?? ''}`;

// Own the checkout panel: what is being paid, the choice of the member and the answer of the backend.
// Phases: idle (closed), review (price and choices), creating (a request is running), form (card form), paid and error.
// onPaid runs after a payment completed immediately, for example from locker credit.
// lockerEnabled tells whether locker credit is open; while it is not, a top-up and a payment from locker credit are never started.
export function useCheckout({ onPaid, lockerEnabled = false } = {}) {
  // Everything the panel shows, kept together so the values always change at the same time.
  const [state, setState] = useState(IDLE_STATE);
  // Key of the target that is open; it is set at once, so a second opening in the same moment is ignored.
  const openKeyRef = useRef(null);
  // Counter that grows on every opening and closing, so the answer of an old request is never applied.
  const sessionRef = useRef(0);
  // Controller that cancels the price request when the panel closes.
  const controllerRef = useRef(null);
  // True while a pay request runs, so a second press in the same moment is ignored.
  const creatingRef = useRef(false);
  // Always points at the latest onPaid handler.
  const onPaidRef = useRef(onPaid);
  // Always points at the latest state, so the pay action can read it without being recreated.
  const stateRef = useRef(state);
  // Always points at the latest locker flag, so the pay action can read it without being recreated.
  const lockerEnabledRef = useRef(lockerEnabled);

  // Keep the handler reference in step with the caller.
  useEffect(() => {
    onPaidRef.current = onPaid;
  }, [onPaid]);

  // Keep the state reference in step with the rendered state.
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Keep the flag reference in step with the caller.
  useEffect(() => {
    lockerEnabledRef.current = lockerEnabled;
  }, [lockerEnabled]);

  // Cancel the price request when the page that owns the panel closes, and forget the open target so a page that mounts again can open it again.
  useEffect(
    () => () => {
      controllerRef.current?.abort();
      openKeyRef.current = null;
    },
    [],
  );

  // Open the panel for a target: { purpose, id, amount }. Nothing is charged and no checkout request is sent.
  const open = useCallback((target) => {
    // Ignore a second opening of the target that is already open.
    if (openKeyRef.current === keyOf(target)) return;
    openKeyRef.current = keyOf(target);
    sessionRef.current += 1;
    const session = sessionRef.current;
    // Cancel the price request of any earlier target.
    controllerRef.current?.abort();

    // A top-up needs no price lookup: the member chose the amount.
    if (target.purpose === 'locker_topup') {
      setState({
        phase: 'review',
        target,
        payable: { purpose: target.purpose, id: '', title: paymentsText.checkout.topUpTitle, amount: target.amount, payable: true, note: '' },
        intent: null,
        errorMessage: '',
      });
      return;
    }

    // Show the panel at once and load the price in the background.
    setState({ phase: 'review', target, payable: null, intent: null, errorMessage: '' });
    const controller = new AbortController();
    controllerRef.current = controller;
    getPayable(target.purpose, target.id, { months: target.months, kind: target.kind, date: target.date, machine: target.machine, signal: controller.signal })
      .then((payable) => {
        // Apply the answer only when the panel still shows the same target.
        if (sessionRef.current === session) setState((current) => ({ ...current, payable }));
      })
      .catch(() => {
        // A cancelled request is ignored; the panel was closed or replaced.
      });
  }, []);

  // Close the panel from any phase; closing is always safe before the member is redirected by Moyasar.
  const close = useCallback(() => {
    sessionRef.current += 1;
    openKeyRef.current = null;
    creatingRef.current = false;
    controllerRef.current?.abort();
    setState(IDLE_STATE);
  }, []);

  // Choose the company that receives the invoice, or null for a personal invoice.
  // The choice can change only while the member is deciding; a changed choice is a different target, so it never reuses an intent that was created for the old one.
  const setCompany = useCallback((companyId) => {
    const { phase, target } = stateRef.current;
    if (!target || (phase !== 'review' && phase !== 'error')) return;
    const nextTarget = { ...target, businessCustomerId: companyId ?? undefined };
    openKeyRef.current = keyOf(nextTarget);
    setState((current) => ({ ...current, phase: current.phase === 'error' ? 'review' : current.phase, target: nextTarget, intent: null, errorMessage: '' }));
  }, []);

  // Start the checkout on the backend for the open target, with or without the locker credit method.
  const pay = useCallback(async (method) => {
    // Ignore a second press while a request runs.
    if (creatingRef.current) return;
    const { phase, target, payable } = stateRef.current;
    // Payment can start only from the choice screen or after an error, and only for something that can be paid.
    if (!target || !payable?.payable || (phase !== 'review' && phase !== 'error')) return;
    // A top-up is paid by card only.
    if (method === 'locker_credit' && target.purpose === 'locker_topup') return;
    // Nothing that involves locker credit is started while locker credit is closed.
    if (!lockerEnabledRef.current && (method === 'locker_credit' || target.purpose === 'locker_topup')) return;
    creatingRef.current = true;
    const session = sessionRef.current;
    setState((current) => ({ ...current, phase: 'creating', errorMessage: '' }));
    try {
      // Send only the purpose and the identifier of the thing that is paid; the server sets the price.
      const intent = await createCheckout({
        purpose: target.purpose,
        amount: target.amount,
        courseId: target.id,
        sessionId: target.id,
        orderNumber: target.id,
        planId: target.id,
        months: target.months,
        facilityId: target.id,
        videoId: target.id,
        classId: target.id,
        kind: target.kind,
        date: target.date,
        businessCustomerId: target.businessCustomerId,
        method,
      });
      // Ignore the answer when the panel was closed or replaced in the meantime.
      if (sessionRef.current !== session) return;
      if (!intent) throw new Error(tr('Empty checkout answer'));
      if (intent.status === 'paid') {
        // Locker credit payments, and cards that settle at once, finish here.
        setState((current) => ({ ...current, phase: 'paid', intent }));
        onPaidRef.current?.();
      } else if (method !== 'locker_credit' && intent.payment) {
        // A card payment continues in the secure Moyasar form.
        setState((current) => ({ ...current, phase: 'form', intent }));
      } else {
        // Any other answer is a failure; the reason of the backend is shown when there is one.
        setState((current) => ({ ...current, phase: 'error', errorMessage: intent.failureReason || paymentsText.checkout.errorMessage }));
      }
    } catch (error) {
      if (sessionRef.current !== session) return;
      // The sentence of the backend (for example "not enough credit") is shown to the member.
      setState((current) => ({ ...current, phase: 'error', errorMessage: getCheckoutErrorMessage(error) }));
    } finally {
      if (sessionRef.current === session) creatingRef.current = false;
    }
  }, []);

  // Pay with the card: the secure form opens after the backend created the payment.
  const payByCard = useCallback(() => pay(undefined), [pay]);
  // Pay with the locker credit: one request, answered immediately.
  const payByLocker = useCallback(() => pay('locker_credit'), [pay]);

  return { ...state, company: state.target?.businessCustomerId ?? null, open, close, setCompany, payByCard, payByLocker };
}
