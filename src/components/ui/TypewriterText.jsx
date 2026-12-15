// Import the React hooks used by the typing sequence.
import { useEffect, useRef, useState } from "react";
// Import the hook that reports whether the visitor prefers reduced motion.
import { useReducedMotion } from "motion/react";
// Import the class merging helper.
import { cn } from "../../utils/cn";

// Phases of the sequence: the word rests, it is highlighted like selected text, its letters are erased, then the next word is typed.
const PHASE_HOLD = "hold";
const PHASE_SELECT = "select";
const PHASE_DELETE = "delete";
const PHASE_TYPE = "type";

// Show a list of words one after another: each word is typed with a natural rhythm, held, highlighted, erased faster and faster, and replaced by the next.
export default function TypewriterText({
  // Words that take turns; the first one is shown completely typed from the start.
  words,
  // Average milliseconds between two typed letters.
  typeDelay = 120,
  // Milliseconds a finished word stays on the screen before it is highlighted.
  holdDelay = 1800,
  // Milliseconds the first word stays on the screen before the sequence begins.
  startDelay = 2200,
  // Milliseconds the highlight stays on the word before the letters are erased.
  selectDelay = 450,
  // Classes of the wrapping element.
  className,
}) {
  // Detect users who prefer reduced motion so the words can stay still.
  const reduceMotion = useReducedMotion();
  // Index of the word that is currently typed, held or erased.
  const [wordIndex, setWordIndex] = useState(0);
  // Letters of the current word that are visible right now.
  const [visibleText, setVisibleText] = useState(words[0]);
  // Current phase of the sequence.
  const [phase, setPhase] = useState(PHASE_HOLD);
  // Remembers that the first word has not been held yet, so it can wait for the entrance of the page.
  const isFirstHold = useRef(true);

  // Schedule exactly one step of the sequence whenever the visible text or the phase changes.
  useEffect(() => {
    // Keep the first word still for visitors who prefer reduced motion.
    if (reduceMotion) return undefined;

    // Word that is being typed or erased.
    const word = words[wordIndex];
    // Timer handle used to cancel the pending step.
    let timerId;

    if (phase === PHASE_HOLD) {
      // Rest, then highlight the word; the first word waits a little longer.
      const wait = isFirstHold.current ? startDelay : holdDelay;
      timerId = window.setTimeout(() => {
        isFirstHold.current = false;
        setPhase(PHASE_SELECT);
      }, wait);
    } else if (phase === PHASE_SELECT) {
      // Keep the highlight visible for a moment, then start erasing.
      timerId = window.setTimeout(() => setPhase(PHASE_DELETE), selectDelay);
    } else if (phase === PHASE_DELETE) {
      if (visibleText.length === 0) {
        // The word is gone, so move on to the next one and start typing it.
        setWordIndex((previous) => (previous + 1) % words.length);
        setPhase(PHASE_TYPE);
      } else {
        // Remove the last letter; the pause shrinks with every letter, so the erasing speeds up.
        timerId = window.setTimeout(
          () => setVisibleText((previous) => previous.slice(0, -1)),
          25 + visibleText.length * 6,
        );
      }
    } else if (visibleText === word) {
      // The word is complete, so let it rest.
      setPhase(PHASE_HOLD);
    } else {
      // Add the next letter after a slightly uneven pause, like a real typist.
      const pause = typeDelay * 0.6 + Math.random() * typeDelay * 0.8;
      timerId = window.setTimeout(
        () => setVisibleText(word.slice(0, visibleText.length + 1)),
        pause,
      );
    }

    // Cancel the pending step when the sequence changes or the component unmounts.
    return () => window.clearTimeout(timerId);
  }, [
    phase,
    visibleText,
    wordIndex,
    words,
    reduceMotion,
    typeDelay,
    holdDelay,
    startDelay,
    selectDelay,
  ]);

  // Render the first word as plain text when the animation is skipped.
  if (reduceMotion) return <span className={className}>{words[0]}</span>;

  // The caret blinks while the word rests and stays steady while letters are typed or erased.
  const isResting = phase === PHASE_HOLD || phase === PHASE_SELECT;
  // The highlight is only drawn while the word is selected for erasing.
  const isSelected = phase === PHASE_SELECT;
  // Index of the newest letter, which glows in gold while the word is being typed or erased.
  const lastIndex = visibleText.length - 1;

  // Render the letters followed by the caret; screen readers receive the first word only.
  return (
    <span className={className}>
      <span className="sr-only">{words[0]}</span>
      <span aria-hidden="true">
        <span
          className={cn(
            "rounded-sm transition-colors duration-200",
            isSelected && "bg-gold/35",
          )}
        >
          {visibleText.split("").map((letter, index) => (
            <span
              key={index}
              className={cn(
                "transition-colors duration-500",
                index === lastIndex && !isResting && "text-gold",
              )}
            >
              {letter}
            </span>
          ))}
        </span>
        <span
          className={cn(
            "ml-[0.06em] inline-block h-[0.8em] w-[0.05em] bg-gold align-baseline shadow-[0_0_14px_var(--color-gold)]",
            isResting && "animate-caret-blink",
          )}
        />
      </span>
    </span>
  );
}
