// Import the React hooks used to hold the message and to manage timers and listeners.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the texts and timings of the mascot.
import { mascotConfig, mascotMessages, mascotRevisitLeadIns } from '../data/mascot';
// Import the event name used by the forms to talk to the mascot.
import { MASCOT_EVENT } from '../utils/mascotEvents';
// Import the helpers that recognise and validate form controls.
import { checkFieldValue, getFirstName, getSchemaField, isMascotField } from '../utils/mascotFields';

// State of the speech bubble before the first message.
const INITIAL_BUBBLE = { text: '', mood: 'idle', gesture: 'none', visible: false, isThinking: false };

// Decide what the mascot says and when: the beats of each section it visits, field hints, typing feedback and form results.
export function useMascotBubble(pathname, stop, paused = false) {
  // Hold the text, the mood and the visibility of the speech bubble.
  const [bubble, setBubble] = useState(INITIAL_BUBBLE);
  // Remember the timer that hides the current message and the timer that ends the thinking phase.
  const hideTimerRef = useRef(0);
  const thinkTimerRef = useRef(0);
  // Remember whether a message is currently visible, so a replacement can skip the thinking phase.
  const isVisibleRef = useRef(false);
  // Remember whether the visible message is a field hint, so it can be removed when the field loses focus.
  const isHintRef = useRef(false);
  // Remember when the last form signal arrived, so a field hint does not replace it immediately.
  const lastSignalAtRef = useRef(0);
  // Count the sections that were explained again after a return, so the short greeting in front of the message changes every time.
  const revisitCountRef = useRef(0);

  // Show a message and replace any message that is still visible; a message with a duration is removed after that time, a message without one stays until the next one replaces it.
  // When the bubble is hidden, the mascot first "thinks" with three dots, then the message appears.
  const show = useCallback((text, { mood = 'idle', gesture = 'none', duration = mascotConfig.speech.minMs, isHint = false } = {}) => {
    // Cancel the timers of the previous message.
    window.clearTimeout(hideTimerRef.current);
    window.clearTimeout(thinkTimerRef.current);
    // Remember the kind of message for the focus handling.
    isHintRef.current = isHint;
    // Display the message and schedule its removal when it has a duration; the text stays in place afterwards so the bubble can fade out smoothly.
    const reveal = () => {
      isVisibleRef.current = true;
      setBubble({ text, mood, gesture, visible: true, isThinking: false });
      if (duration === null) return;
      hideTimerRef.current = window.setTimeout(() => {
        isVisibleRef.current = false;
        setBubble((current) => ({ ...current, visible: false }));
      }, duration);
    };
    // Replace a visible message directly; otherwise show the thinking dots first.
    if (isVisibleRef.current) {
      reveal();
      return;
    }
    isVisibleRef.current = true;
    setBubble({ text: '', mood: 'idle', gesture: 'none', visible: true, isThinking: true });
    thinkTimerRef.current = window.setTimeout(reveal, mascotConfig.thinkingMs);
  }, []);

  // Hide the current message right away.
  const hide = useCallback(() => {
    // Cancel the pending timers, then hide the bubble while keeping its text for the fade-out.
    window.clearTimeout(hideTimerRef.current);
    window.clearTimeout(thinkTimerRef.current);
    isVisibleRef.current = false;
    setBubble((current) => (current.visible ? { ...current, visible: false } : current));
  }, []);

  // Start the greetings of a new page from the first one again.
  useEffect(() => {
    revisitCountRef.current = 0;
  }, [pathname]);

  // Say the message of the current beat shortly after the mascot has walked to its place; every beat of every visit is spoken, also when the visitor returns to a section.
  useEffect(() => {
    // Nothing to say before the first section is known, or for a section without a script.
    if (!stop?.beat) return undefined;
    // Stop talking about the previous beat while the mascot walks.
    if (!isHintRef.current) hide();
    // While the visitor keeps the mascot parked somewhere, it stays quiet about the sections.
    if (paused) return undefined;
    const timer = window.setTimeout(() => {
      // Stay quiet while the visitor is filling in a form field; the field hint is more useful there.
      if (isMascotField(document.activeElement)) return;
      const { beat, beatIndex, isRevisit, target } = stop;
      // A returning visitor is welcomed back in front of the first message of the section.
      let { text } = beat;
      if (isRevisit && beatIndex === 0) {
        text = `${mascotRevisitLeadIns[revisitCountRef.current % mascotRevisitLeadIns.length]}${text}`;
        revisitCountRef.current += 1;
      }
      // A beat with a reachable target is shown with a pointing hand; a pointing beat without a target falls back to an open hand.
      let { gesture } = beat;
      if (target) gesture = 'point';
      else if (gesture === 'point') gesture = 'present';
      // The message of a beat stays in the bubble until the mascot moves on, so it can be read in peace.
      show(text, { mood: beat.mood, gesture, duration: null });
    }, mascotConfig.arrivalDelayMs);
    // Cancel the announcement when the visitor moves on before it is spoken.
    return () => window.clearTimeout(timer);
  }, [stop, show, hide, paused]);

  // React to the form controls of the whole site: focus hints, typing feedback and name greeting.
  useEffect(() => {
    // Timer of the pending typing check and a counter that discards outdated check results.
    let validationTimer = 0;
    let checkCounter = 0;
    // Cancel any pending typing check.
    const cancelCheck = () => {
      window.clearTimeout(validationTimer);
      checkCounter += 1;
    };

    // Show a hint that explains the field that just received focus.
    const handleFocusIn = (event) => {
      // Ignore everything that is not a form control.
      if (!isMascotField(event.target)) return;
      cancelCheck();
      // Keep a recent form result visible, because the form moves the focus to the first invalid field right after it.
      if (Date.now() - lastSignalAtRef.current < mascotConfig.signalHoldMs) return;
      // Pick the hint of the field, then of its type, then the default one.
      const { target } = event;
      const hint =
        mascotMessages.fieldHints[target.id] ??
        mascotMessages.typeHints[target.type] ??
        mascotMessages.defaultHint;
      show(hint, { duration: mascotConfig.hintDurationMs, isHint: true });
    };

    // Say hello to the visitor by name or remove the hint when a field loses focus.
    const handleFocusOut = (event) => {
      if (!isMascotField(event.target)) return;
      cancelCheck();
      // After the name field, greet the visitor with the first name that was typed.
      if (event.target.id === 'fullName') {
        const firstName = getFirstName(event.target.value);
        if (firstName.length >= 2) {
          show(mascotMessages.nameGreeting(firstName), { mood: 'happy' });
          return;
        }
      }
      // Otherwise remove a field hint that is still visible.
      if (isHintRef.current) hide();
    };

    // Check an email address or a phone number shortly after the visitor stops typing.
    const handleInput = (event) => {
      const { target } = event;
      if (!isMascotField(target)) return;
      // Only emails and phone numbers have rules to check.
      const schemaField = getSchemaField(target);
      if (!schemaField) return;
      cancelCheck();
      const value = target.value.trim();
      // An empty value needs no feedback.
      if (!value) return;
      // Remember which check is the newest, then run it after the typing pause.
      const currentCheck = checkCounter;
      validationTimer = window.setTimeout(async () => {
        const isValid = await checkFieldValue(schemaField, value);
        // Drop the result when the visitor has typed or moved on in the meantime.
        if (currentCheck !== checkCounter) return;
        const texts = mascotMessages[schemaField === 'email' ? 'email' : 'phone'];
        show(isValid ? texts.valid : texts.invalid, { mood: isValid ? 'happy' : 'worried' });
      }, mascotConfig.validationDelayMs);
    };

    // Show the message that belongs to a signal sent by a form.
    const handleSignal = (event) => {
      const entry = mascotMessages.signals[event.detail?.signal];
      if (!entry) return;
      cancelCheck();
      lastSignalAtRef.current = Date.now();
      show(entry.text, { mood: entry.mood, duration: entry.duration });
    };

    // Listen on the document so every form on every page is covered without touching the form components.
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    document.addEventListener('input', handleInput);
    window.addEventListener(MASCOT_EVENT, handleSignal);
    // Remove the listeners and pending work when the mascot unmounts.
    return () => {
      cancelCheck();
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
      document.removeEventListener('input', handleInput);
      window.removeEventListener(MASCOT_EVENT, handleSignal);
    };
  }, [show, hide]);

  // Clear the timers when the mascot unmounts.
  useEffect(
    () => () => {
      window.clearTimeout(hideTimerRef.current);
      window.clearTimeout(thinkTimerRef.current);
    },
    [],
  );

  // Expose the current bubble state to the component.
  return bubble;
}
