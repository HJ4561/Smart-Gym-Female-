// Import React helpers.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
// Import the API calls, hooks, texts and helpers.
import { checkInMember, checkOutMember, lookupMember, verifyMemberIdentity } from '../api/adminMemberLookup.api';
import { ApiError } from '../api/httpClient';
import { adminMembersText } from '../data/admin/members';
import { adminMemberLookupText, PASS_PREFIX } from '../data/admin/memberLookup';
import { useActionNotice } from './useActionNotice';
import { useMemberActions } from './useMemberActions';

// Texts of the desk.
const { messages } = adminMemberLookupText;
// Nothing ticked yet in the first-visit check.
const NO_TICKS = { iqama: false, photo: false };
// Number of recent inquiries that the desk remembers.
const RECENT_LIMIT = 3;

// Decide how a typed text is looked up: a text that starts with the pass prefix is a pass, everything else is an Iqama number.
function classifyLookupText(text) {
  const trimmed = text.trim();
  return trimmed.startsWith(PASS_PREFIX) ? { kind: 'pass', value: trimmed } : { kind: 'iqama', value: trimmed };
}

// Describe a failed request as a sentence: the backend sentence when there is one.
function describeError(error) {
  return error instanceof ApiError ? error.detail || error.message : messages.error;
}

// Own the lookup desk: the inquiry in progress, the member that was found, the recent inquiries of this visit, the check-in and the actions on the member.
export function useMemberLookup() {
  // Result of the last inquiry: "idle", "loading", "found", "notFound", "pending" (signup not approved yet) or "error".
  const [state, setState] = useState({ status: 'idle', model: null, registration: null });
  // The inquiry that produced the result: the typed value and whether it was an Iqama number or a pass.
  const [typed, setTyped] = useState({ kind: '', value: '' });
  // Recent inquiries of this visit, the newest first; they are never stored.
  const [recent, setRecent] = useState([]);
  // Open check-in of the member, and the length of the session that was just ended.
  const [checkIn, setCheckIn] = useState(null);
  const [ended, setEnded] = useState(null);
  // The two ticks of the first-visit check, and whether the backend refused a check-in because that check is missing.
  const [ticks, setTicks] = useState(NO_TICKS);
  const [firstVisitForced, setFirstVisitForced] = useState(false);
  // Name of the running check-in request ("checkIn" or "checkOut"), or an empty text.
  const [busy, setBusy] = useState('');
  // Result message of the last action.
  const { notice, show } = useActionNotice();
  // Open panel of a quick action ("extend", "freeze", "unfreeze", "message" or "reset_password"), or an empty text.
  const [panelKind, setPanelKind] = useState('');
  // Number of the latest inquiry and its controller; answers of older inquiries are ignored.
  const latestRef = useRef(0);
  const controllerRef = useRef(null);
  // Blocks a second check-in request before the next render.
  const busyRef = useRef(false);

  // Cancel the running inquiry when the page closes.
  useEffect(() => () => controllerRef.current?.abort(), []);

  // Run an inquiry; a quiet one keeps the screen as it is until the answer arrives.
  const run = useCallback(
    async (inquiry, { quiet }) => {
      latestRef.current += 1;
      const number = latestRef.current;
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      if (!quiet) {
        show('idle', '');
        setPanelKind('');
        setEnded(null);
        setTicks(NO_TICKS);
        setFirstVisitForced(false);
        setState({ status: 'loading', model: null, registration: null });
      }
      try {
        const result = await lookupMember({ [inquiry.kind]: inquiry.value, signal: controller.signal });
        // A newer inquiry has been started in the meantime.
        if (number !== latestRef.current) return;
        if (!result.found) {
          setCheckIn(null);
          setState({ status: result.reason === 'registration_pending' ? 'pending' : 'notFound', model: null, registration: result.registration });
          return;
        }
        const { found, ...model } = result;
        setState({ status: 'found', model, registration: null });
        setCheckIn(model.activeCheckIn);
        // Move the member to the front of the recent inquiries.
        setRecent((current) => [{ id: model.member.id, fullName: model.member.fullName, text: inquiry.value }, ...current.filter((item) => item.id !== model.member.id)].slice(0, RECENT_LIMIT));
      } catch (error) {
        if (error?.name === 'AbortError' || number !== latestRef.current) return;
        // A failed quiet inquiry keeps the screen and reports the failure.
        if (quiet) show('error', describeError(error));
        else setState({ status: 'error', model: null, registration: null });
      }
    },
    [show],
  );

  // Look a member up by the typed text; a caller that already knows what the text is (an Iqama number or a pass) names its kind.
  const lookup = useCallback(
    (text, kind) => {
      const inquiry = kind ? { kind, value: String(text).trim() } : classifyLookupText(text);
      if (!inquiry.value) return Promise.resolve();
      setTyped(inquiry);
      return run(inquiry, { quiet: false });
    },
    [run],
  );

  // Repeat the last inquiry without a loading state.
  const refresh = useCallback(() => (typed.value ? run(typed, { quiet: true }) : Promise.resolve()), [run, typed]);

  // The member that the quick actions work on.
  const actionMember = useMemo(() => (state.model ? { id: state.model.member.id, fullName: state.model.member.fullName, email: state.model.member.email, phone: state.model.member.phone } : null), [state.model]);
  // Report a successful action, close its panel and look the member up again so the banner and the dates are current.
  const handleActionSuccess = ({ kind, member, values }) => {
    setPanelKind('');
    show('success', adminMembersText.notices[kind]({ member, values }));
    refresh();
  };
  const actions = useMemberActions(actionMember, { onSuccess: handleActionSuccess });

  // Return the desk to its empty starting state: the running inquiry is cancelled, and the result, the check-in, the open panel and the messages are removed; the recent inquiries stay.
  const clear = () => {
    latestRef.current += 1;
    controllerRef.current?.abort();
    controllerRef.current = null;
    setState({ status: 'idle', model: null, registration: null });
    setTyped({ kind: '', value: '' });
    setCheckIn(null);
    setEnded(null);
    setTicks(NO_TICKS);
    setFirstVisitForced(false);
    setPanelKind('');
    actions.reset();
    show('idle', '');
  };

  // Open the panel of a quick action; a second press on the same action closes it.
  const togglePanel = (kind) => {
    actions.reset();
    setPanelKind((current) => (current === kind ? '' : kind));
  };
  const closePanel = () => {
    actions.reset();
    setPanelKind('');
  };

  // Run one check-in request at a time.
  const runCheck = async (name, task) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(name);
    try {
      await task();
    } catch (error) {
      if (error?.name !== 'AbortError') show('error', describeError(error));
    } finally {
      busyRef.current = false;
      setBusy('');
    }
  };

  // The first-visit check is needed while the backend marks the membership so, or after it refused a check-in for that reason; a member who is already checked in needs none.
  const firstVisitRequired = !checkIn && (state.model?.membership?.needsFirstVisitCheck === true || firstVisitForced);
  const firstVisitReady = ticks.iqama && ticks.photo;

  // Tick or untick one of the two first-visit checks.
  const setTick = (name, value) => setTicks((current) => ({ ...current, [name]: value }));

  // Check the member in; on the first visit the identity is recorded first, and the desk then shows the running session.
  const startCheckIn = () =>
    runCheck('checkIn', async () => {
      show('idle', '');
      // The check-in stays locked until both ticks are on.
      if (firstVisitRequired && !firstVisitReady) {
        show('error', adminMemberLookupText.firstVisit.needTicks);
        return;
      }
      try {
        if (firstVisitRequired) await verifyMemberIdentity({ id: state.model.member.id, iqamaChecked: true, photoChecked: true });
        const created = await checkInMember({ id: state.model.member.id });
        setEnded(null);
        setCheckIn(created);
        setFirstVisitForced(false);
        // The first visit is over: the member no longer needs the identity check.
        setState((current) => (current.model?.membership ? { ...current, model: { ...current.model, membership: { ...current.model.membership, needsFirstVisitCheck: false } } } : current));
        show('success', messages.checkedIn(state.model.member.fullName));
      } catch (error) {
        // The backend asks for the first-visit check: show the two ticks, even when the lookup did not announce it.
        if (error instanceof ApiError && error.body?.reason === 'first_visit') {
          setFirstVisitForced(true);
          show('error', error.detail || adminMemberLookupText.firstVisit.needTicks);
          return;
        }
        throw error;
      }
    });

  // Check the member out of the open check-in and show the length of the session.
  const endCheckIn = () =>
    runCheck('checkOut', async () => {
      show('idle', '');
      const finished = await checkOutMember({ checkInId: checkIn.id });
      setCheckIn(null);
      setEnded({ durationMinutes: finished.durationMinutes ?? 0 });
    });

  // Copy the typed Iqama number to the clipboard; a pass lookup has no Iqama number to copy.
  const copyIqama = async () => {
    try {
      await navigator.clipboard.writeText(typed.value);
      show('success', messages.copied);
    } catch {
      show('error', messages.copyFailed);
    }
  };

  return { ...state, typed, recent, checkIn, ended, busy, notice, firstVisit: { required: firstVisitRequired, ready: firstVisitReady, ticks, setTick }, lookup, clear, refresh, startCheckIn, endCheckIn, copyIqama, actions, panelKind, togglePanel, closePanel };
}
