// Import the React hooks used by the animations.
import { useEffect, useRef, useState } from "react";
// Import icons.
import { MdCheck, MdFitnessCenter } from "react-icons/md";
// Import shared pieces.
import Container from "../ui/Container";
import SectionTag from "../ui/SectionTag";
import HighlightedText from "../ui/HighlightedText";
import Reveal from "../ui/Reveal";
// Import the class merging helper.
import { cn } from "../../utils/cn";
// Import data.
import { whyChoose } from "../../data/home";

// Needle angle for every step: the four straight directions use fixed angles, while the four diagonals use the angle
// published by the dial stylesheet (--dial-diag), so the needle always points exactly at a tile of the elliptical dial.
const NEEDLE_ANGLES = [
  "rotate-0",
  "rotate-(--dial-diag)",
  "rotate-90",
  "rotate-[calc(180deg_-_var(--dial-diag))]",
  "rotate-180",
  "rotate-[calc(180deg_+_var(--dial-diag))]",
  "rotate-270",
  "rotate-[calc(360deg_-_var(--dial-diag))]",
  "rotate-360",
];

// Decide whether animations should be skipped because motion is reduced or observers are unavailable.
function shouldSkipAnimation() {
  // Without a browser window there is nothing to animate.
  if (typeof window === "undefined") return true;
  // Respect the visitor's reduced motion setting.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return true;
  // Fall back to the finished state when the browser cannot observe visibility.
  return !("IntersectionObserver" in window);
}

// Drive the desktop sequence: wait until the stage is visible, then advance one step at a time.
// Step 0 shows only the needle, steps 1 to total reveal one reason each, and step total + 1 is the final turn.
function useClockSequence(total, startDelay = 100, interval = 330) {
  // Reference to the element whose visibility starts the sequence.
  const stageRef = useRef(null);
  // The last step of the sequence.
  const finalStep = total + 1;
  // Start at the finished state when the animation must be skipped.
  const [step, setStep] = useState(() =>
    shouldSkipAnimation() ? finalStep : 0,
  );

  useEffect(() => {
    // Nothing to schedule when the finished state is already shown.
    if (shouldSkipAnimation()) return undefined;
    // Read the stage element once.
    const stage = stageRef.current;
    if (!stage) return undefined;

    // Timer handle shared by every scheduled step so it can be cleared on cleanup.
    let timerId;

    // Move to the given step and schedule the following one until the sequence ends.
    const advance = (nextStep) => {
      setStep(nextStep);
      if (nextStep < finalStep) {
        timerId = window.setTimeout(() => advance(nextStep + 1), interval);
      }
    };

    // Start the sequence the first time the stage is clearly visible on screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        timerId = window.setTimeout(() => advance(1), startDelay);
      },
      { threshold: 0.35 },
    );
    observer.observe(stage);

    // Stop observing and clear any pending timer when the component unmounts.
    return () => {
      observer.disconnect();
      window.clearTimeout(timerId);
    };
  }, [finalStep, interval, startDelay]);

  // Expose the stage reference and the current step.
  return { stageRef, step };
}

// Track the furthest row on screen and move the needle towards it one row at a time.
function useScrollReveal(total, stepDelay = 180) {
  // Index of the furthest row that is on screen; -1 means no row has been seen yet.
  const [target, setTarget] = useState(() =>
    shouldSkipAnimation() ? total - 1 : -1,
  );
  // Index of the row the needle currently points at.
  const [reached, setReached] = useState(() =>
    shouldSkipAnimation() ? total - 1 : -1,
  );
  // Collection of the row elements registered by the list.
  const nodes = useRef([]);

  useEffect(() => {
    // Nothing to observe when every row is already shown.
    if (shouldSkipAnimation()) return undefined;

    // Raise the target whenever a row scrolls comfortably into view.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const index = Number(entry.target.dataset.index);
          setTarget((previous) => Math.max(previous, index));
        });
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0.5 },
    );
    nodes.current.forEach((node) => node && observer.observe(node));

    // Stop observing when the list unmounts.
    return () => observer.disconnect();
  }, [total]);

  useEffect(() => {
    // Nothing to do while the needle has caught up with the target.
    if (reached >= target) return undefined;
    // Move the needle down by one row after a short pause so every move is visible.
    const timerId = window.setTimeout(
      () => setReached((previous) => previous + 1),
      stepDelay,
    );
    return () => window.clearTimeout(timerId);
  }, [reached, target, stepDelay]);

  // Create a ref callback that registers the row element at the given index.
  const setNode = (index) => (element) => {
    nodes.current[index] = element;
  };

  // Expose the reached index and the registration helper.
  return { reached, setNode };
}

// Slim gold needle drawn on a tall canvas whose hub sits exactly in the centre, so it rotates around its own pivot.
function ClockNeedle({ className }) {
  // Render the blade, its two inner curves, a short tail and the hub.
  return (
    <svg
      viewBox="0 0 40 200"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn("w-auto", className)}
    >
      {/* Main blade pointing towards the top of the canvas. */}
      <path
        d="M20 4 C27 36 28 70 22.5 95 L17.5 95 C12 70 13 36 20 4 Z"
        className="fill-current"
      />
      {/* Two fine curves that give the blade a feathered, engraved look. */}
      <path
        d="M20 28 C15 48 15 66 18 88"
        className="stroke-cream/60"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M20 28 C25 48 25 66 22 88"
        className="stroke-cream/60"
        strokeWidth="1"
        strokeLinecap="round"
      />
      {/* Short counterweight tail below the hub. */}
      <path
        d="M19 105 L21 105 L20.5 130 L19.5 130 Z"
        className="fill-current"
      />
      {/* Hub ring and centre dot. */}
      <circle
        cx="20"
        cy="100"
        r="7"
        strokeWidth="3"
        className="fill-cream stroke-current"
      />
      <circle cx="20" cy="100" r="2" className="fill-current" />
    </svg>
  );
}

// Class names of the two tile layouts: "stack" places the label under the icon (dial), "row" places it beside the icon (timeline).
const TILE_STYLES = {
  stack: {
    root: "flex-col gap-1 text-center",
    box: "size-11 rounded-xl lg:size-12",
    icon: "size-5 lg:size-6",
    label: "min-h-[2.3em] text-balance text-xs leading-[1.15] lg:text-[13px]",
  },
  row: {
    root: "flex-row gap-3.5 text-left",
    box: "size-10 rounded-xl",
    icon: "size-5",
    label: "text-[15px] leading-tight",
  },
};

// Reason tile: a rounded gold square holding the icon with a short label; it fades in when the needle reaches it and keeps its colour afterwards.
function ReasonTile({
  icon: Icon,
  title,
  visible,
  layout = "stack",
  className,
}) {
  // Pick the class names that belong to the requested layout.
  const styles = TILE_STYLES[layout];

  // Render the icon box followed by the small label.
  return (
    <div
      className={cn(
        "flex items-center transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:delay-0",
        styles.root,
        // Hidden tiles sit slightly lower and smaller; revealed tiles wait for the needle to arrive first.
        visible
          ? "translate-y-0 scale-100 opacity-100 delay-100"
          : "translate-y-1.5 scale-95 opacity-0",
        className,
      )}
    >
      {/* Rounded square box that holds the icon. */}
      <span
        className={cn(
          "grid shrink-0 place-items-center bg-gold text-charcoal shadow-gold",
          styles.box,
        )}
      >
        <Icon aria-hidden="true" className={styles.icon} />
      </span>
      {/* Short label next to the box; on the dial it reserves two lines so every icon stays on its own ellipse. */}
      <span className={cn("font-semibold text-charcoal", styles.label)}>
        {title}
      </span>
    </div>
  );
}

// Dial with two needles: one stays fixed at the top, the other sweeps from one reason to the next and returns to the top when all are shown.
function ClockDial({ step, className }) {
  // Keep the needle on the first position until the sequence starts, then follow the current step.
  const angleIndex = Math.min(Math.max(step - 1, 0), NEEDLE_ANGLES.length - 1);

  // Render the fixed needle and the rotating needle with a small clock-like overshoot, sized from the vertical radius.
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute left-1/2 top-1/2 size-[calc(var(--dial-ry)*1.4)] -translate-x-1/2 -translate-y-1/2",
        className,
      )}
    >
      {/* Fixed needle that always points to the top; it slides in from the left. */}
      <Reveal from="left" delay={0.1} className="absolute inset-0">
        <ClockNeedle className="absolute left-1/2 top-1/2 h-[78%] -translate-x-1/2 -translate-y-1/2 text-charcoal" />
      </Reveal>
      {/* Sweeping needle; it slides in from the right. */}
      <Reveal from="right" delay={0.25} className="absolute inset-0">
        <div
          className={cn(
            "absolute inset-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
            NEEDLE_ANGLES[angleIndex],
          )}
        >
          <ClockNeedle className="absolute left-1/2 top-1/2 h-full -translate-x-1/2 -translate-y-1/2 text-gold-deep drop-shadow-[0_0_10px_rgba(212,167,44,0.35)]" />
        </div>
      </Reveal>
    </div>
  );
}

// Vertical version of the clock for phones: the needle hops from row to row as the visitor scrolls.
function ReasonTimeline({ reasons, label }) {
  // Follow how far down the list the visitor has scrolled.
  const { reached, setNode } = useScrollReveal(reasons.length);
  // Index of the last row, which has no line below it.
  const lastIndex = reasons.length - 1;

  // Render the starting needle followed by one row per reason.
  return (
    <div className="mx-auto mt-4 max-w-sm sm:hidden">
      {/* Starting point: only the needle is visible until the first row is reached. */}
      <Reveal from="left" aria-hidden="true" className="relative h-11">
        <span className="absolute bottom-0 left-4.5 top-9 w-0.5 -translate-x-1/2 rounded-full bg-charcoal/15" />
        <span
          className={cn(
            "absolute bottom-0 left-4.5 top-9 w-0.5 origin-top -translate-x-1/2 rounded-full bg-gold transition-transform duration-300 motion-reduce:transition-none",
            reached >= 0 ? "scale-y-100" : "scale-y-0",
          )}
        />
        <span
          className={cn(
            "absolute left-0 top-0 size-9 rounded-full border-2 border-gold-deep/40 bg-cream",
            reached < 0 && "motion-safe:animate-pulse",
          )}
        />
        <span className="absolute left-0 top-0 size-9">
          <ClockNeedle className="absolute left-1/2 top-1/2 h-10 -translate-x-1/2 -translate-y-1/2 text-charcoal" />
        </span>
        <span
          className={cn(
            "absolute left-0 top-0 size-9 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
            reached >= 0 ? "rotate-180" : "rotate-0",
          )}
        >
          <ClockNeedle className="absolute left-1/2 top-1/2 h-12 -translate-x-1/2 -translate-y-1/2 text-gold-deep drop-shadow-[0_0_8px_rgba(212,167,44,0.35)]" />
        </span>
      </Reveal>

      {/* One row per reason. */}
      <ol aria-label={label}>
        {reasons.map((reason, index) => {
          // Work out the state of this row relative to the needle.
          const isCurrent = reached === index;
          const isDone = reached > index;
          const isVisible = reached >= index;

          return (
            <li
              key={reason.title}
              ref={setNode(index)}
              data-index={index}
              className="relative pb-3 pl-14 last:pb-0"
            >
              {/* Line that connects this row to the next one and fills with gold as the needle moves on. */}
              {index < lastIndex && (
                <>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-4.5 top-0 w-0.5 -translate-x-1/2 rounded-full bg-charcoal/15"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute bottom-0 left-4.5 top-0 w-0.5 origin-top -translate-x-1/2 rounded-full bg-gold transition-transform duration-300 motion-reduce:transition-none",
                      isDone ? "scale-y-100" : "scale-y-0",
                    )}
                  />
                </>
              )}

              {/* Node on the line: empty, holding the needle, or checked. */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-0 top-0.5 z-10 grid size-9 place-items-center rounded-full border-2 transition-colors duration-150 delay-100 motion-reduce:transition-none motion-reduce:delay-0",
                  isDone && "border-gold bg-gold text-charcoal",
                  isCurrent && "border-gold-deep bg-cream shadow-gold",
                  !isVisible && "border-charcoal/20 bg-cream",
                )}
              >
                <span
                  className={cn(
                    "absolute inset-0 transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
                    isCurrent && "rotate-90 opacity-100",
                    isDone && "rotate-90 opacity-0",
                    !isVisible && "-rotate-45 opacity-0",
                  )}
                >
                  <ClockNeedle className="absolute left-1/2 top-1/2 h-10 -translate-x-1/2 -translate-y-1/2 text-gold-deep" />
                </span>
                <MdCheck
                  className={cn(
                    "size-4.5 transition-opacity duration-300 motion-reduce:transition-none",
                    isDone ? "opacity-100" : "opacity-0",
                  )}
                />
              </span>

              <ReasonTile
                icon={reason.icon}
                title={reason.title}
                visible={isVisible}
                layout="row"
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// Animated backdrop of the dial: a slowly turning tick bezel and a softly beating glow in the centre.
function DialBackdrop() {
  // Render the decorative layers behind the tiles and the needles; none of them can receive clicks or be read aloud.
  return (
    <Reveal
      from="zoom"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    >
      {/* Ring of fine tick marks that turns very slowly like the bezel of a stopwatch. */}
      <span className="dial-bezel" />
      {/* Soft glow in the centre that pulses with a double beat. */}
      <span className="dial-heartbeat" />
    </Reveal>
  );
}

// Section where a gold needle sweeps around a compact dial and reveals the reasons one by one, directly on the page background.
export default function WhyChooseUs() {
  // Read the section content.
  const { tag, title, highlight, subtitle, dialLabel, reasons } = whyChoose;
  // Total number of reasons shown around the dial.
  const total = reasons.length;
  // Drive the dial sequence once it scrolls into view.
  const { stageRef, step } = useClockSequence(total, 1100);

  // Render the heading, the dial layout for tablets and desktops and the vertical layout for phones.
  return (
    <section
      data-guide="why"
      aria-labelledby="why-title"
      className="relative overflow-hidden py-5 sm:py-6"
    >
      <Container>
        {/* Section introduction. */}
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-1 text-center">
          <Reveal from="left">
            <SectionTag icon={MdFitnessCenter}>{tag}</SectionTag>
          </Reveal>
          <Reveal
            as="h2"
            from="right"
            delay={0.1}
            id="why-title"
            className="text-balance text-lg font-extrabold leading-tight tracking-tight sm:text-xl lg:text-2xl"
          >
            <HighlightedText text={title} highlight={highlight} />
          </Reveal>
          <Reveal
            as="p"
            from="left"
            delay={0.2}
            className="max-w-2xl text-balance text-xs leading-relaxed text-muted sm:text-sm"
          >
            {subtitle}
          </Reveal>
        </div>

        {/* Dial layout for tablets and desktops: eight reason tiles on an ellipse around a central needle, revealed one by one as the needle sweeps. */}
        <div
          ref={stageRef}
          role="group"
          aria-label={dialLabel}
          className="dial-stage relative mx-auto mt-4 hidden sm:block"
        >
          {/* Animated backdrop drawn behind the tiles and the needles. */}
          <DialBackdrop />
          {reasons.map((reason, index) => (
            <div key={reason.title} data-slot={index} className="dial-slot">
              <ReasonTile
                icon={reason.icon}
                title={reason.title}
                visible={step > index}
                className="w-(--dial-tile-w) rounded-2xl bg-cream p-0.5"
              />
            </div>
          ))}
          <ClockDial step={step} />
        </div>

        {/* Phone layout: a compact vertical timeline that the needle follows while scrolling. */}
        <ReasonTimeline reasons={reasons} label={dialLabel} />
      </Container>
    </section>
  );
}
