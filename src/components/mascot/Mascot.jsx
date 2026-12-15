// Import the hook that exposes the current page address.
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
// Import the hooks that find the section being read, move the mascot and decide what it says.
import { useMascotGuide } from '../../hooks/useMascotGuide';
import { useMascotMotion } from '../../hooks/useMascotMotion';
import { useMascotBubble } from '../../hooks/useMascotBubble';
// Import the drawing and the speech bubble.
import MascotFigure from './MascotFigure';
import MascotBubble from './MascotBubble';

// Guide character that walks through every page like a shop assistant: it stands on an empty place of the section the visitor is reading, explains it in a short speech bubble,
// walks up to buttons and fields and points at them with its hand, and walks on to the next section. It also sits beside the form field being filled in.
// It lives inside the page, so it scrolls with the content, ignores pointer input so it never blocks the page, and is hidden from assistive technology; real validation messages stay in the forms themselves.
export default function Mascot() {
  // Read the current page so the scripts match it.
  const { pathname } = useLocation();
  // Find the section that is being read, then get the message state and the references used by the movement.
  const stop = useMascotGuide(pathname);
  // True while the visitor has picked the mascot up and parked it somewhere; the guided tour pauses until it is released.
  const [isPinned, setIsPinned] = useState(false);
  const bubble = useMascotBubble(pathname, stop, isPinned);
  // The face and the arms show the mood and the gesture of the message only while the message is visible.
  const isSpeaking = bubble.visible && !bubble.isThinking;
  const mood = bubble.visible ? bubble.mood : 'idle';
  const gesture = isSpeaking ? bubble.gesture : 'none';
  // The pointing hand is out only while a message about a target is spoken.
  const { rootRef, bubbleRef } = useMascotMotion(stop, gesture === 'point', isPinned, setIsPinned);

  // A new page starts with a free mascot again, so it guides the visitor through the new content.
  useEffect(() => {
    setIsPinned(false);
  }, [pathname]);

  // Render the wrapper that is positioned through CSS variables inside the page; it stays invisible until the first position is set.
  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-bubble="above"
      data-point="none"
      data-side="left"
      className="group/mascot pointer-events-none absolute top-0 left-0 z-40 w-14 origin-bottom translate-x-(--mascot-x) translate-y-(--mascot-y) opacity-0 transition-opacity duration-500 select-none will-change-transform data-[pop=true]:animate-mascot-pop data-[ready=true]:opacity-100 print:hidden"
    >
      <MascotBubble ref={bubbleRef} text={bubble.text} mood={bubble.mood} visible={bubble.visible} isThinking={bubble.isThinking} />
      {/* Handle of the mascot: it is the only part that takes pointer input. Drag it to park the mascot anywhere; double-tap it to let it guide again. */}
      <div
        data-mascot-grip=""
        className="pointer-events-auto origin-bottom cursor-grab touch-none transition-transform duration-200 group-data-[dragging=true]/mascot:scale-110 group-data-[dragging=true]/mascot:cursor-grabbing"
      >
        <MascotFigure mood={mood} gesture={gesture} />
      </div>
    </div>
  );
}
