// Import React ref hook.
import { useRef } from "react";
// Import icons.
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
// Import shared pieces.
import Container from "../ui/Container";
import Button from "../ui/Button";
import SectionTag from "../ui/SectionTag";
import HighlightedText from "../ui/HighlightedText";
import Reveal from "../ui/Reveal";
import ProgramCard from "./ProgramCard";
// Import data and constants.
import { homePrograms } from "../../data/home";
import { ROUTES } from "../../constants/routes";

// Shared style for the round arrow buttons.
const arrowClass =
  "grid size-8 place-items-center rounded-full bg-white text-charcoal shadow-card transition-colors hover:bg-gold";

// Horizontally scrollable list of program cards with arrow controls.
export default function ProgramsCarousel() {
  // Keep a reference to the scroll container so the arrows can move it.
  const trackRef = useRef(null);

  // Scroll the track by exactly one card (card width plus gap) in the requested direction.
  const scrollBy = (direction) => {
    // Read the track and its first card; nothing to do before they are mounted.
    const track = trackRef.current;
    const firstCard = track?.firstElementChild;
    if (!track || !firstCard) return;
    // Measure the real gap so the step stays correct at every breakpoint.
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    // Move the track by one card step.
    track.scrollBy({
      left: direction * (firstCard.offsetWidth + gap),
      behavior: "smooth",
    });
  };

  // Render the header row and the scroll track.
  return (
    <section
      data-guide="programs"
      aria-labelledby="programs-title"
      className="bg-alabaster py-8 md:py-10"
    >
      <Container>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col items-start gap-2">
            <Reveal from="left">
              <SectionTag>{homePrograms.tag}</SectionTag>
            </Reveal>
            <Reveal
              as="h2"
              from="left"
              delay={0.1}
              id="programs-title"
              className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl"
            >
              <HighlightedText
                text={homePrograms.title}
                highlight={homePrograms.highlight}
              />
            </Reveal>
          </div>
          <Reveal from="right" delay={0.15} className="flex items-center gap-2">
            <Button to={ROUTES.SERVICES} variant="dark" size="sm" data-mascot="programs-all">
              {homePrograms.viewAllLabel}
            </Button>
            <button
              type="button"
              aria-label="Scroll programs left"
              onClick={() => scrollBy(-1)}
              className={arrowClass}
            >
              <MdChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Scroll programs right"
              onClick={() => scrollBy(1)}
              className={arrowClass}
            >
              <MdChevronRight aria-hidden="true" className="size-5" />
            </button>
          </Reveal>
        </div>

        {/* Scrollable track with snap points for touch devices; from the sm breakpoint it matches the content width so the cards fit it exactly without a cut-off edge. */}
        <div
          ref={trackRef}
          className="scrollbar-none -mx-4 flex snap-x scroll-pl-4 gap-3 overflow-x-auto overflow-y-hidden px-4 pb-3 sm:mx-0 sm:scroll-pl-0 sm:px-0"
        >
          {homePrograms.items.map((program, index) => (
            <ProgramCard
              key={program.id}
              index={index}
              program={program}
              joinLabel={homePrograms.joinLabel}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
