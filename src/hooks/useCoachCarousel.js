// Import the React hooks used to manage state, timers, observers and stable callbacks.
import { useCallback, useEffect, useRef, useState } from "react";

// Minimum horizontal travel, in pixels, for a drag or swipe to change the active coach.
const SWIPE_DISTANCE = 45;
// Horizontal travel, in pixels, after which a pointer gesture counts as a drag and not as a tap.
const DRAG_TOLERANCE = 8;
// Furthest distance from the active slide that still gets its own visible spot on the ring.
const VISIBLE_RING_RADIUS = 2;

// Translate a slide index into the ring position name used by the stylesheet (-2, -1, 0, 1, 2 or "back").
export function getRingPosition(index, active, count) {
  // Measure how many steps the slide is ahead of the active one, wrapping around the end of the list.
  let offset = (index - active + count) % count;
  // Convert the forward distance into the shortest signed distance so slides can sit on either side.
  if (offset > count / 2) offset -= count;
  // Slides that are too far away travel to the back of the ring where they are hidden.
  return Math.abs(offset) > VISIBLE_RING_RADIUS ? "back" : String(offset);
}

// Manage the active coach, the automatic rotation and the drag, swipe and keyboard controls of the ring.
export function useCoachCarousel(count, autoplayDelay = 3000) {
  // Track which coach currently sits at the front of the ring.
  const [active, setActive] = useState(0);
  // Remember whether a mouse pointer is resting over the carousel.
  const [isHovered, setIsHovered] = useState(false);
  // Remember whether keyboard focus is inside the carousel.
  const [hasFocus, setHasFocus] = useState(false);
  // Remember whether the carousel is currently on screen.
  const [isInView, setIsInView] = useState(false);

  // Keep a reference to the carousel region so its visibility can be observed.
  const regionRef = useRef(null);
  // Store the horizontal position where the current pointer gesture started.
  const pointerStartX = useRef(null);
  // Store whether the latest gesture moved far enough to be a drag, so the click that follows can be ignored.
  const didDrag = useRef(false);

  // Move to the next coach and wrap to the first one after the last.
  const next = useCallback(
    () => setActive((current) => (current + 1) % count),
    [count],
  );
  // Move to the previous coach and wrap to the last one before the first.
  const previous = useCallback(
    () => setActive((current) => (current - 1 + count) % count),
    [count],
  );
  // Bring a specific coach to the front, unless the click was really the end of a drag.
  const goTo = useCallback((index) => {
    // Ignore the click that browsers fire after a drag gesture finishes.
    if (didDrag.current) {
      didDrag.current = false;
      return;
    }
    setActive(index);
  }, []);

  // Watch the region so the rotation only runs while the carousel is visible.
  useEffect(() => {
    // Grab the observed element once so the cleanup uses the same node.
    const region = regionRef.current;
    // Do nothing until the element exists.
    if (!region) return undefined;
    // Update the visibility flag whenever the carousel enters or leaves the viewport.
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.25 },
    );
    // Start observing the region.
    observer.observe(region);
    // Stop observing when the component unmounts.
    return () => observer.disconnect();
  }, []);

  // The ring rotates by itself unless the visitor is interacting with it or it is off screen.
  const isRotating = !isHovered && !hasFocus && isInView && count > 1;

  // Schedule the next automatic step; the timer restarts after every change of the active coach.
  useEffect(() => {
    // Skip scheduling when the rotation is paused.
    if (!isRotating) return undefined;
    // Advance to the next coach after the configured delay.
    const timer = window.setTimeout(next, autoplayDelay);
    // Cancel the pending step whenever the inputs change or the component unmounts.
    return () => window.clearTimeout(timer);
  }, [active, isRotating, autoplayDelay, next]);

  // Handlers placed on the outer carousel region.
  const regionProps = {
    // Reference used by the visibility observer.
    ref: regionRef,
    // Let the left and right arrow keys rotate the ring while focus is inside the carousel.
    onKeyDown: (event) => {
      if (event.key === "ArrowRight") {
        // Prevent the page from scrolling sideways.
        event.preventDefault();
        next();
      } else if (event.key === "ArrowLeft") {
        // Prevent the page from scrolling sideways.
        event.preventDefault();
        previous();
      }
    },
    // Pause the rotation only for keyboard focus, so a mouse click on a control does not freeze it.
    onFocus: (event) => {
      if (event.target.matches(":focus-visible")) setHasFocus(true);
    },
    // Resume the rotation once focus leaves the carousel completely.
    onBlur: (event) => {
      if (!event.currentTarget.contains(event.relatedTarget))
        setHasFocus(false);
    },
    // Pause the rotation while a mouse pointer rests over the carousel.
    onPointerEnter: (event) => {
      if (event.pointerType === "mouse") setIsHovered(true);
    },
    // Resume the rotation when the mouse pointer leaves.
    onPointerLeave: (event) => {
      if (event.pointerType === "mouse") setIsHovered(false);
    },
  };

  // Handlers placed on the stage that holds the ring, enabling drag and swipe with mouse, pen and touch.
  const stageProps = {
    // Remember where the gesture started; only the primary mouse button counts.
    onPointerDown: (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      pointerStartX.current = event.clientX;
      didDrag.current = false;
    },
    // Decide at the end of the gesture whether it was a swipe to the left, a swipe to the right or just a tap.
    onPointerUp: (event) => {
      if (pointerStartX.current === null) return;
      const distance = event.clientX - pointerStartX.current;
      pointerStartX.current = null;
      if (Math.abs(distance) > DRAG_TOLERANCE) didDrag.current = true;
      if (distance <= -SWIPE_DISTANCE) next();
      else if (distance >= SWIPE_DISTANCE) previous();
    },
    // Forget the gesture when the browser takes it over, for example to scroll the page.
    onPointerCancel: () => {
      pointerStartX.current = null;
    },
    // Forget the gesture when the pointer leaves the stage before it is released.
    onPointerLeave: () => {
      pointerStartX.current = null;
    },
  };

  // Expose everything the carousel component needs.
  return { active, isRotating, next, previous, goTo, regionProps, stageProps };
}
