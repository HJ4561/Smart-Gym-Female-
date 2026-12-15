// Import the React hooks used for refs, state and effects.
import { useEffect, useRef, useState } from "react";

// Share of the viewport height measured from the top; an element is revealed once its top edge is above this line.
const TRIGGER_LINE = 0.9;

// Checks of every element that is still waiting to be revealed.
const pendingChecks = new Set();
// Identifier of the animation frame that is already scheduled, or 0 when none is scheduled.
let scheduledFrame = 0;
// Whether the shared scroll and resize listeners are currently attached.
let listening = false;

// Run every pending check once per animation frame.
function runChecks() {
  // Allow the next frame to be scheduled.
  scheduledFrame = 0;
  // Each check removes itself from the set as soon as its element has been revealed.
  pendingChecks.forEach((check) => check());
}

// Schedule a single run of all pending checks for the next animation frame.
function scheduleChecks() {
  // Skip when a run is already scheduled.
  if (scheduledFrame) return;
  scheduledFrame = window.requestAnimationFrame(runChecks);
}

// Attach the shared listeners the first time an element starts waiting.
function startListening() {
  // Skip when the listeners are already attached.
  if (listening) return;
  window.addEventListener("scroll", scheduleChecks, { passive: true });
  window.addEventListener("resize", scheduleChecks);
  listening = true;
}

// Detach the shared listeners once nothing is waiting any more.
function stopListening() {
  // Keep the listeners while at least one element is still waiting.
  if (!listening || pendingChecks.size > 0) return;
  window.removeEventListener("scroll", scheduleChecks);
  window.removeEventListener("resize", scheduleChecks);
  window.cancelAnimationFrame(scheduledFrame);
  scheduledFrame = 0;
  listening = false;
}

// Report, exactly once, that an element has reached the lower part of the screen.
// The position is measured with the hidden offset removed, so an element that starts far to the side or below its place
// is revealed when its real place reaches the screen, never earlier or later because of its starting offset.
export function useRevealTrigger({ hiddenOffsetY = 0, observeParent = false } = {}) {
  // Reference to the element that is revealed.
  const ref = useRef(null);
  // Whether the reveal has already been triggered.
  const [revealed, setRevealed] = useState(false);

  // Start watching the element after it is mounted.
  useEffect(() => {
    // Read the mounted element and decide which box is measured.
    const element = ref.current;
    const target = observeParent ? element?.parentElement : element;
    // Do nothing when nothing can be measured.
    if (!target) return undefined;

    // Reveal the element once its natural top edge is inside the trigger zone.
    const check = () => {
      // The parent is never moved by this element, so its offset is zero.
      const offset = observeParent ? 0 : hiddenOffsetY;
      const top = target.getBoundingClientRect().top - offset;
      // Keep waiting while the element is still below the trigger line.
      if (top >= window.innerHeight * TRIGGER_LINE) return;
      // Stop watching and report the reveal.
      pendingChecks.delete(check);
      stopListening();
      setRevealed(true);
    };

    // Register the check and run it once on the next frame for elements that are already on screen.
    pendingChecks.add(check);
    startListening();
    scheduleChecks();

    // Stop watching when the element unmounts before it was revealed.
    return () => {
      pendingChecks.delete(check);
      stopListening();
    };
  }, [hiddenOffsetY, observeParent]);

  // Expose the ref to attach and the reveal result.
  return { ref, revealed };
}
