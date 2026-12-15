// Import the animation helpers: motion elements that glide between layout positions, and the config that respects reduced motion.
import { motion, MotionConfig } from "motion/react";
// Import the control icons.
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
// Import shared pieces.
import Container from "../ui/Container";
import Reveal from "../ui/Reveal";
import SmartImage from "../ui/SmartImage";
import SectionHeading from "../shared/SectionHeading";
import TestimonialCard from "./TestimonialCard";
// Import the carousel logic, the class merging helper and the data.
import { useCoachCarousel } from "../../hooks/useCoachCarousel";
import { cn } from "../../utils/cn";
import { homeTestimonials } from "../../data/home";
import { useApiResource } from "../../hooks/useApiResource";
import { apiGet } from "../../api/httpClient";
import { t as tr } from '../../i18n/translate';

// The newest approved reviews (4★+ with a comment) members left for a coach or course.
const fetchLiveReviews = ({ signal } = {}) =>
  apiGet("/public/live/", { signal }).then((live) => (Array.isArray(live?.reviews) ? live.reviews : []));

// Time, in milliseconds, that each story stays on screen before the carousel moves on.
const AUTOPLAY_DELAY = 2000;

// Motion of every portrait when the row advances: a smooth glide into its new spot, matching the easing of the coach carousel.
const GLIDE_TRANSITION = { duration: 0.65, ease: [0.22, 0.8, 0.24, 1] };

// Grid column of a portrait from the md breakpoint upward, by its position in the row (0 is the large portrait on the left).
// The classes are written out in full because Tailwind only generates classes that appear as complete strings in the source,
// so the carousel shows exactly six stories.
const PHOTO_COLUMNS = [
  "md:col-start-1 md:col-end-2",
  "md:col-start-2 md:col-end-3",
  "md:col-start-3 md:col-end-4",
  "md:col-start-4 md:col-end-5",
  "md:col-start-5 md:col-end-6",
  "md:col-start-6 md:col-end-7",
];

// Visual order of a portrait on phones, where the small portraits flow below the review, by its position in the row.
const PHOTO_ORDER = [
  "order-1",
  "order-2",
  "order-3",
  "order-4",
  "order-5",
  "order-6",
];

// Sizes of the portraits and rows from the md breakpoint upward, kept in CSS variables so only the breakpoints change them.
const STAGE_SIZES =
  "md:[--story-small:4.5rem] md:[--story-active:11rem] md:[--story-small-h:6.5rem] md:[--story-active-h:17rem] md:[--story-text-h:10.5rem] lg:[--story-small:5.5rem] lg:[--story-active:13.5rem] lg:[--story-small-h:8rem] lg:[--story-active-h:19rem] lg:[--story-text-h:11rem]";

// Stage layout: a stacked, centred column on phones and, from md upward, a bottom-aligned row with the large portrait first and the review above the small portraits.
const STAGE_LAYOUT =
  "grid grid-cols-5 gap-2 md:grid-cols-[var(--story-active)_repeat(5,var(--story-small))] md:grid-rows-[var(--story-text-h)_var(--story-small-h)] md:justify-center md:gap-x-3 md:gap-y-0";

// Shared style of the round arrow buttons.
const arrowClass =
  "grid size-8 shrink-0 place-items-center rounded-full bg-white text-charcoal shadow-card transition-colors hover:bg-gold motion-reduce:transition-none";

// Member stories on a photo carousel: the active story is the large portrait on the left with its review, and the other portraits follow it in order.
// When the carousel advances, every portrait glides one step to its new place instead of jumping there.
export default function TestimonialsSection() {
  // Read the content and the six stories.
  const { controls: labels } = homeTestimonials;
  const { data: reviews } = useApiResource(fetchLiveReviews);
  // Real reviews fill the six places first (with their real stars); the curated stories fill the rest.
  const items = homeTestimonials.items.map((story, i) => {
    const r = Array.isArray(reviews) ? reviews[i] : null;
    if (!r) return { ...story, key: `story-${i}` };
    return {
      key: `review-${i}`, name: r.name, quote: r.comment, rating: r.rating,
      result: r.kind === "course" ? tr(`Course: ${r.about}`) : tr(`Coach ${r.about}`),
      meta: tr("Verified member review"), image: null, imageAlt: tr(`Review by ${r.name}`),
    };
  });
  // Read the state and the interaction handlers from the carousel hook.
  const { active, isRotating, next, previous, goTo, regionProps, stageProps } =
    useCoachCarousel(items.length, AUTOPLAY_DELAY);
  // Look up the story shown for the review and the screen reader announcement.
  const current = items[active];

  // Render the heading, the stage, the announcement and the control row.
  return (
    <section
      data-guide="stories"
      aria-labelledby="stories-title"
      className="bg-alabaster py-6 md:py-8"
    >
      <Container>
        <SectionHeading
          id="stories-title"
          tag={homeTestimonials.tag}
          title={homeTestimonials.title}
          highlight={homeTestimonials.highlight}
          className="mb-4"
        />
        <Reveal>
          <div
            {...regionProps}
            role="group"
            aria-roledescription="carousel"
            aria-label={labels.carouselLabel}
            className="mx-auto w-full max-w-[15rem] md:max-w-none"
          >
            {/* Stage: the active story takes the first position and the stories after it follow, wrapping around to the ones before it. */}
            {/* MotionConfig gives every portrait the same glide and turns the movement off for visitors who prefer reduced motion. */}
            <MotionConfig reducedMotion="user" transition={GLIDE_TRANSITION}>
              <div
                {...stageProps}
                data-mascot="story-stage"
                className={cn(
                  STAGE_LAYOUT,
                  STAGE_SIZES,
                  "touch-pan-y select-none [&_img]:pointer-events-none",
                )}
              >
                {items.map((item, index) => {
                  // Distance of this story from the active one, which is its position in the visual row.
                  const position =
                    (index - active + items.length) % items.length;
                  // Position zero is the large portrait.
                  const isActive = position === 0;
                  // Buttons keep their place in the markup so keyboard focus is never lost; the grid places them visually.
                  return (
                    <motion.button
                      key={item.key}
                      layout
                      type="button"
                      onClick={() => goTo(index)}
                      aria-label={
                        isActive
                          ? undefined
                          : `${labels.showLabel} ${item.name}`
                      }
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "relative block w-full self-end overflow-hidden rounded-2xl bg-gold-soft shadow-card transition-opacity duration-300 motion-reduce:transition-none",
                        PHOTO_COLUMNS[position],
                        PHOTO_ORDER[position],
                        isActive
                          ? "z-10 col-span-5 row-start-1 aspect-[4/5] cursor-default md:aspect-auto md:row-end-3 md:h-(--story-active-h)"
                          : "aspect-[2/3] cursor-pointer opacity-75 hover:opacity-100 md:aspect-auto md:row-start-2 md:row-end-3 md:h-(--story-small-h)",
                      )}
                    >
                      {/* The photo layer glides together with its frame so the picture is never stretched while the frame changes size. */}
                      <motion.span layout className="absolute inset-0 block">
                        <SmartImage
                          src={item.image}
                          alt={isActive ? item.imageAlt : ""}
                          width={520}
                          height={780}
                          className="object-top"
                        />
                      </motion.span>
                    </motion.button>
                  );
                })}
                {/* Keyed so the review animates in again for every story. */}
                <TestimonialCard key={current.key} item={current} />
              </div>
            </MotionConfig>

            {/* Announce the story shown to screen readers, but stay silent while the carousel rotates by itself. */}
            <p
              className="sr-only"
              aria-live={isRotating ? "off" : "polite"}
              aria-atomic="true"
            >
              {`${current.name}, ${current.meta}`}
            </p>

            {/* Control row: previous, picker dots and next. */}
            <div className="mt-3 flex items-center justify-center gap-2.5">
              <button
                type="button"
                aria-label={labels.previousLabel}
                onClick={previous}
                className={arrowClass}
              >
                <MdChevronLeft aria-hidden="true" className="size-4" />
              </button>

              <ul aria-label={labels.dotsLabel} className="flex items-center">
                {items.map((item, index) => (
                  <li key={item.key} className="shrink-0">
                    <button
                      type="button"
                      aria-label={`${labels.showLabel} ${item.name}`}
                      aria-current={index === active ? "true" : undefined}
                      onClick={() => goTo(index)}
                      className="group grid h-7 min-w-5 place-items-center px-0.5"
                    >
                      {/* The dot of the story shown stretches into a gold pill. */}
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
                className={arrowClass}
              >
                <MdChevronRight aria-hidden="true" className="size-4" />
              </button>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
