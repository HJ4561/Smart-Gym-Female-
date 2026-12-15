// Import the React hooks used to follow the scroll position.
import { useSyncExternalStore } from "react";
// Import the arrow icon.
import { MdArrowUpward } from "react-icons/md";
// Import the class merging helper.
import { cn } from "../../utils/cn";
import { t as tr } from '../../i18n/translate';

// Scroll distance in pixels after which the button fades in.
const SHOW_AFTER_PX = 400;

// Subscribe to scrolling; React calls this once and removes the listener automatically.
const subscribeToScroll = (onChange) => {
  // A passive listener tells the browser that scrolling is never blocked by this code.
  window.addEventListener("scroll", onChange, { passive: true });
  // Stop listening when the button unmounts.
  return () => window.removeEventListener("scroll", onChange);
};

// Round gold button, matching the brand colours, that brings the visitor back to the top of the page; it only appears once the page has been scrolled down.
export default function ScrollTopButton() {
  // Know whether the visitor has scrolled far enough for the button to be useful.
  const visible = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > SHOW_AFTER_PX,
    () => false,
  );

  // Scroll to the top smoothly, or instantly for visitors who prefer reduced motion.
  const handleClick = () => {
    // Read the motion preference of the visitor's system.
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Move to the very top of the page.
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  // Render a button that fades and slides in; while hidden it cannot be clicked, focused or read by assistive technology.
  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={tr("Scroll back to the top of the page")}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={cn(
        "grid size-12 place-items-center rounded-full bg-gold text-charcoal shadow-gold transition-[opacity,translate,visibility,scale] duration-300 hover:scale-105 focus-visible:outline-charcoal motion-reduce:transition-none sm:size-14",
        visible
          ? "pointer-events-auto visible translate-y-0 opacity-100"
          : "pointer-events-none invisible translate-y-3 opacity-0",
      )}
    >
      <MdArrowUpward aria-hidden="true" className="size-6 sm:size-7" />
    </button>
  );
}
