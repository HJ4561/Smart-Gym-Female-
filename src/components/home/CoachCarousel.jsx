// Import the control icons.
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
// Import the carousel logic and the ring position helper.
import {
  getRingPosition,
  useCoachCarousel,
} from "../../hooks/useCoachCarousel";
// Import the slide and the info card.
import CoachSlide from "./CoachSlide";
import CoachInfoCard from "./CoachInfoCard";
// Import the class merging helper.
import Reveal from "../ui/Reveal";
import { cn } from "../../utils/cn";

// Shared style of the round arrow and play buttons.
const controlClass =
  "grid shrink-0 place-items-center rounded-full bg-white text-charcoal shadow-card transition-colors hover:bg-gold motion-reduce:transition-none";

// Sizes of the ring for the compact variant, kept in CSS variables so only the breakpoints change them.
// The classes are written out in full because Tailwind only generates classes that appear as complete strings in the source.
const COMPACT_STAGE_SIZES =
  "[--coach-w:9rem] [--coach-h:13.5rem] [--coach-x1:5.4rem] [--coach-x2:8.2rem] [--coach-depth:4rem] sm:[--coach-w:10rem] sm:[--coach-h:15rem] sm:[--coach-x1:7.8rem] sm:[--coach-x2:12rem] sm:[--coach-depth:4.5rem] lg:[--coach-w:13.5rem] lg:[--coach-h:20.25rem] lg:[--coach-x1:9.2rem] lg:[--coach-x2:14rem] lg:[--coach-depth:5rem]";

// Circular 3D carousel split in two halves: the tilted info card on the left and the ring of coaches on the right.
// The compact variant shrinks the ring, the info card, the gaps and the controls.
export default function CoachCarousel({
  coaches,
  labels,
  ctaLabel,
  ctaTo,
  compact = false,
}) {
  // Read the state and the interaction handlers from the carousel hook.
  const { active, isRotating, next, previous, goTo, regionProps, stageProps } =
    useCoachCarousel(coaches.length);
  // Look up the coach at the front for the screen reader announcement.
  const current = coaches[active];

  // Render the ring stage, the announcement and the control row.
  return (
    <div
      {...regionProps}
      role="group"
      aria-roledescription="carousel"
      aria-label={labels.carouselLabel}
      className="relative"
    >
      {/* Two halves on large screens: info card on the left, ring on the right; the ring comes first on small screens. */}
      <div
        className={cn(
          "grid items-center lg:grid-cols-2",
          compact ? "gap-4 lg:gap-8" : "gap-6 lg:gap-10",
        )}
      >
        {/* Left half: card of the coach at the front; keyed so it animates in again for every coach. */}
        <Reveal from="left" className="order-2 flex justify-center lg:order-1">
          <CoachInfoCard
            key={current.name}
            coach={current}
            ctaLabel={ctaLabel}
            ctaTo={ctaTo}
            compact={compact}
          />
        </Reveal>

        {/* Right half: the ring. The sides are clipped so outer portraits end at the screen edge without horizontal scrolling. */}
        <Reveal
          from="right"
          delay={0.15}
          className="order-1 -mx-4 overflow-x-clip px-4 sm:-mx-6 sm:px-6 lg:order-2 lg:mx-0 lg:px-0"
        >
          <div
            {...stageProps}
            className={cn("coach-stage", compact && COMPACT_STAGE_SIZES)}
          >
            {coaches.map((coach, index) => (
              <CoachSlide
                key={coach.name}
                coach={coach}
                index={index}
                total={coaches.length}
                position={getRingPosition(index, active, coaches.length)}
                isActive={index === active}
                showLabel={labels.showLabel}
                onSelect={goTo}
              />
            ))}
          </div>
        </Reveal>
      </div>

      {/* Announce the coach at the front to screen readers, but stay silent while the ring rotates by itself. */}
      <p
        className="sr-only"
        aria-live={isRotating ? "off" : "polite"}
        aria-atomic="true"
      >
        {`${current.name}, ${current.role}`}
      </p>

      {/* Control row: previous, picker dots and next, centred under both halves. */}
      <Reveal
        from="up"
        delay={0.3}
        className={cn(
          "flex items-center justify-center",
          compact ? "mt-3 gap-2.5" : "mt-4 gap-3",
        )}
      >
        <button
          type="button"
          aria-label={labels.previousLabel}
          onClick={previous}
          className={cn(controlClass, compact ? "size-8" : "size-9")}
        >
          <MdChevronLeft
            aria-hidden="true"
            className={compact ? "size-4" : "size-5"}
          />
        </button>

        <ul aria-label={labels.dotsLabel} className="flex items-center">
          {coaches.map((coach, index) => (
            <li key={coach.name} className="shrink-0">
              <button
                type="button"
                aria-label={`${labels.showLabel} ${coach.name}`}
                aria-current={index === active ? "true" : undefined}
                onClick={() => goTo(index)}
                className={cn(
                  "group grid place-items-center px-0.5",
                  compact ? "h-7 min-w-5" : "h-8 min-w-6",
                )}
              >
                {/* The dot of the coach at the front stretches into a gold pill. */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-2 shrink-0 rounded-full transition-all duration-300 motion-reduce:transition-none",
                    index === active
                      ? "w-6 bg-gold"
                      : "w-2 bg-charcoal/20 group-hover:bg-gold/60",
                  )}
                />
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          aria-label={labels.nextLabel}
          onClick={next}
          className={cn(controlClass, compact ? "size-8" : "size-9")}
        >
          <MdChevronRight
            aria-hidden="true"
            className={compact ? "size-4" : "size-5"}
          />
        </button>
      </Reveal>
    </div>
  );
}
