// Import the React hooks used for state and effects.
import { useEffect, useState } from "react";
// Import the hook that reports a reduced motion preference.
import { useReducedMotion } from "motion/react";

// Pattern that splits a statistic such as "500+" or "100%" into prefix, number and suffix.
const STAT_PATTERN = /^(\D*)(\d[\d,]*(?:\.\d+)?)(\D*)$/;

// Break a statistic text into the parts needed to animate its number.
function parseStat(value) {
  // Try to match the text against the expected shape.
  const match = STAT_PATTERN.exec(value);
  // Return nothing when the text has no animatable number.
  if (!match) return null;
  // Extract the three captured parts.
  const [, prefix, rawNumber, suffix] = match;
  // Count the digits after the decimal point so the format stays the same while counting.
  const decimals = rawNumber.includes(".") ? rawNumber.split(".")[1].length : 0;
  // Return everything the animation needs.
  return {
    prefix,
    suffix,
    decimals,
    // Remember whether the original number used thousands separators.
    grouped: rawNumber.includes(","),
    // Numeric target the count rises to.
    target: parseFloat(rawNumber.replace(/,/g, "")),
  };
}

// Ease the progress so the count starts fast and slows down as it reaches the target.
function easeOutCubic(progress) {
  return 1 - (1 - progress) ** 3;
}

// Show a statistic that counts up from zero to its value once it becomes active.
export default function CountUp({ value, active, duration = 2000, className }) {
  // Split the statistic text once per render.
  const parsed = parseStat(value);
  // Detect users who prefer reduced motion so the final value can be shown at once.
  const reduceMotion = useReducedMotion();
  // Current number shown on screen.
  const [current, setCurrent] = useState(0);
  // Whether the text holds a number that can be animated.
  const hasNumber = parsed !== null;
  // Target of the animation, or zero when the text has no number.
  const target = hasNumber ? parsed.target : 0;

  // Run the counting animation when the element becomes active.
  useEffect(() => {
    // Wait until the statistic is visible and has a number to animate.
    if (!active || !hasNumber) return undefined;
    // Animation length in milliseconds; zero jumps straight to the final value.
    const length = reduceMotion ? 0 : duration;
    // Identifier of the pending animation frame.
    let frameId = 0;
    // Moment the animation began.
    let startTime = null;

    // Advance the number on every animation frame.
    const step = (now) => {
      // Remember the first frame as the start.
      if (startTime === null) startTime = now;
      // Share of the animation that has passed, from 0 to 1.
      const progress =
        length === 0 ? 1 : Math.min((now - startTime) / length, 1);
      // Update the displayed number with the eased value.
      setCurrent(target * easeOutCubic(progress));
      // Ask for another frame until the target is reached.
      if (progress < 1) frameId = requestAnimationFrame(step);
    };
    // Start the first frame.
    frameId = requestAnimationFrame(step);

    // Cancel the pending frame when the component unmounts or the inputs change.
    return () => cancelAnimationFrame(frameId);
  }, [active, hasNumber, target, duration, reduceMotion]);

  // Render the text unchanged when it holds no number.
  if (!hasNumber) return <span className={className}>{value}</span>;

  // Format the current number with the same decimals and grouping as the final value.
  const formatted = current.toLocaleString("en-US", {
    minimumFractionDigits: parsed.decimals,
    maximumFractionDigits: parsed.decimals,
    useGrouping: parsed.grouped,
  });

  // Render the animated text for the eye and the final value for assistive technology.
  return (
    <span className={className}>
      {/* Final value announced by screen readers instead of every intermediate number. */}
      <span className="sr-only">{value}</span>
      {/* Animated value with equal-width digits so the layout never jitters while counting. */}
      <span aria-hidden="true" className="tabular-nums">
        {parsed.prefix}
        {formatted}
        {parsed.suffix}
      </span>
    </span>
  );
}
