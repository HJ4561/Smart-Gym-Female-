// Import the React hooks used to measure the gather offset and to read the calm motion setting.
import { useContext, useLayoutEffect, useState } from "react";
// Import the animation primitives from the motion library.
import { motion, useReducedMotion } from "motion/react";
// Import the hook that reports when the element reaches the screen.
import { useRevealTrigger } from "../../hooks/useRevealTrigger";
// Import the calm motion setting of the portals and its limits.
import { CalmMotionContext } from "../../context/CalmMotionContext";
import { CALM_MAX_DURATION, CALM_MAX_TRAVEL } from "../../config/motionConfig";

// Smooth deceleration: the element travels quickly at first and then settles gently into place.
const EASE = [0.22, 1, 0.36, 1];

// Unit direction of every sliding entrance; the element starts on the opposite side of its resting place.
const SLIDE_DIRECTIONS = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: 1 },
  down: { x: 0, y: -1 },
};

// Starting distance in pixels for every kind of entrance.
const DEFAULT_DISTANCES = {
  left: 170,
  right: 170,
  up: 90,
  down: 90,
  gather: 150,
  zoom: 0,
};

// Starting scale of the zoom entrance and of the gathered pile of cards.
const ZOOM_START_SCALE = 0.6;
const GATHER_START_SCALE = 0.7;

// Variants shared by every entrance; the custom value carries the settings of the individual element.
const variants = {
  // Starting pose: invisible and moved away from the resting place.
  hidden: ({ from, distance, gatherX }) => {
    // Cards start below the middle of their group.
    if (from === "gather") {
      return { opacity: 0, x: gatherX, y: distance, scale: GATHER_START_SCALE };
    }
    // Zoomed elements start small and in place.
    if (from === "zoom") return { opacity: 0, scale: ZOOM_START_SCALE };
    // Sliding elements start beside or below the resting place.
    const direction = SLIDE_DIRECTIONS[from] ?? SLIDE_DIRECTIONS.up;
    return { opacity: 0, x: direction.x * distance, y: direction.y * distance };
  },
  // Final pose: fully visible and resting in place.
  visible: ({ from, distance, gatherX, delay, duration }) => {
    // Cards rise into the middle of their group first and then spread to their own places.
    if (from === "gather") {
      return {
        opacity: [0, 1, 1],
        x: [gatherX, gatherX, 0],
        y: [distance, 0, 0],
        scale: [GATHER_START_SCALE, 0.9, 1],
        transition: { duration: duration * 1.6, delay, times: [0, 0.45, 1], ease: EASE },
      };
    }
    // Every other entrance is a single smooth move.
    return {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: { duration, delay, ease: EASE },
    };
  },
};

// Animate content into its resting place the first time it reaches the screen.
// "from" chooses the entrance: left, right, up, down, zoom, or gather (rise into the middle of the group, then spread out).
// "observeParent" reveals the element when its parent reaches the screen, which suits rows that scroll sideways inside their parent.
export default function Reveal({
  as = "div",
  from: requestedFrom = "up",
  delay = 0,
  duration: requestedDuration = 0.9,
  distance,
  observeParent = false,
  className,
  children,
  ...rest
}) {
  // Detect users who prefer reduced motion so animations can be skipped.
  const reduceMotion = useReducedMotion();
  // Inside the portals every slide becomes a short rise, so all pages enter the same quiet way.
  const calm = useContext(CalmMotionContext);
  const from = calm && (requestedFrom === "left" || requestedFrom === "right") ? "up" : requestedFrom;
  // Resolve the starting distance of the chosen entrance; the portals keep it short.
  const requestedTravel = distance ?? DEFAULT_DISTANCES[from] ?? DEFAULT_DISTANCES.up;
  const travel = calm ? Math.min(requestedTravel, CALM_MAX_TRAVEL) : requestedTravel;
  // Length of the entrance; the portals keep it short.
  const duration = calm ? Math.min(requestedDuration, CALM_MAX_DURATION) : requestedDuration;
  // Vertical part of the starting offset, needed to measure where the element really belongs.
  const hiddenOffsetY =
    from === "gather" ? travel : (SLIDE_DIRECTIONS[from]?.y ?? 0) * travel;
  // Report when the element reaches the screen.
  const { ref, revealed } = useRevealTrigger({ hiddenOffsetY, observeParent });
  // Horizontal distance from the element to the middle of its parent, used by the gather entrance.
  const [gatherX, setGatherX] = useState(0);

  // Measure how far the element has to travel sideways to start in the middle of its group.
  useLayoutEffect(() => {
    // Only the gather entrance needs the measurement.
    if (from !== "gather") return undefined;
    // Compute the offset between the centre of the parent and the centre of the element.
    const measure = () => {
      const element = ref.current;
      const parent = element?.parentElement;
      if (!element || !parent) return;
      const own = element.getBoundingClientRect();
      const group = parent.getBoundingClientRect();
      setGatherX(group.left + group.width / 2 - (own.left + own.width / 2));
    };
    // Measure once after mounting and again whenever the window changes size.
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [from, ref]);

  // Render a plain element when animation should be avoided.
  if (reduceMotion) {
    const PlainTag = as;
    return (
      <PlainTag className={className} {...rest}>
        {children}
      </PlainTag>
    );
  }

  // Pick the animated version of the requested element.
  const MotionTag = motion[as];

  // Render the element in its hidden pose and move it to its place once it is revealed.
  return (
    <MotionTag
      ref={ref}
      className={className}
      variants={variants}
      custom={{ from, distance: travel, gatherX, delay, duration }}
      initial="hidden"
      animate={revealed ? "visible" : "hidden"}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}
