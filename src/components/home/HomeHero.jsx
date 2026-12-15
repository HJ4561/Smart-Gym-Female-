// Import the arrow icon used inside the main call to action.
import { MdArrowForward } from "react-icons/md";
// Import shared pieces.
import Container from "../ui/Container";
import Button from "../ui/Button";
import Reveal from "../ui/Reveal";
import TypewriterText from "../ui/TypewriterText";
// Import the background video layer of this hero.
import HeroVideo from "./HeroVideo";
// Import the statistics band that follows the hero.
import StatsStrip from "./StatsStrip";
// Import data and constants.
import { homeHero } from "../../data/home";
import { ROUTES, ANCHORS } from "../../constants/routes";

// Home opening: a full-screen cinematic hero with background video, large headline and two calls to action, followed by the statistics band.
export default function HomeHero() {
  // Render the hero and the statistics band; the negative top margin (header height plus its 1px border) slides the hero under the transparent header.
  return (
    <>
      <section
        data-guide="hero"
        aria-labelledby="home-title"
        className="relative isolate -mt-[calc(3.5rem+1px)] flex min-h-svh flex-col overflow-hidden bg-charcoal text-white"
      >
        {/* Background video; it chooses the file that fits the screen orientation. */}
        <HeroVideo media={homeHero.media} />

        {/* Text column aligned with the logo; bottom aligned on portrait screens, centred on landscape ones. */}
        <Container className="relative z-10 flex flex-1 flex-col justify-end pb-10 pt-28 sm:pb-12 landscape:justify-center landscape:pt-20">
          <div className="flex w-full flex-col items-start gap-5 sm:gap-6 landscape:max-w-xl">
            {/* Headline: every line is a block so the three-line layout is identical on every screen. */}
            <h1 id="home-title" className="hero-title font-display uppercase">
              {homeHero.titleLines.map((line, index) => (
                <Reveal
                  key={line}
                  as="span"
                  // Lines enter from opposite sides, one after another.
                  from={index % 2 === 0 ? "left" : "right"}
                  delay={0.15 + index * 0.18}
                  duration={1.1}
                  className="block"
                >
                  {/* The first line cycles through the rotating words; the other lines stay fixed. */}
                  {index === 0 ? (
                    <TypewriterText words={homeHero.rotatingWords} />
                  ) : (
                    line
                  )}{" "}
                </Reveal>
              ))}
            </h1>

            {/* Short supporting sentence, hidden on very short screens where space is tight. */}
            <Reveal
              as="p"
              from="left"
              delay={0.7}
              className="hero-lead max-w-md text-sm leading-relaxed text-white/80 sm:max-w-xl sm:text-base md:max-w-2xl md:text-lg landscape:max-w-sm landscape:text-base"
            >
              {homeHero.description}
            </Reveal>

            {/* Primary outlined action and a quiet secondary link. */}
            <Reveal
              from="up"
              delay={0.9}
              className="flex w-full flex-wrap items-center gap-x-5 gap-y-3"
            >
              <Button
                to={ANCHORS.BOOKING_FORM}
                data-mascot="hero-cta"
                variant="outline"
                icon={<MdArrowForward aria-hidden="true" />}
                className="h-12 rounded-sm border-gold bg-gold px-6 text-xs font-semibold uppercase tracking-[0.16em] text-charcoal shadow-gold hover:border-gold hover:bg-gold hover:text-charcoal hover:brightness-110 sm:text-xs"
              >
                {homeHero.primaryCta}
              </Button>
              <Button
                to={ROUTES.MEMBERSHIP}
                variant="outline"
                className="h-12 rounded-sm border-transparent px-1 text-xs font-semibold uppercase tracking-[0.16em] text-white/85 underline decoration-white/60 underline-offset-8 hover:border-transparent hover:bg-transparent hover:text-gold hover:decoration-gold sm:text-xs"
              >
                {homeHero.secondaryCta}
              </Button>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Statistics band placed just below the first screen, so it only appears once the visitor scrolls. */}
      <StatsStrip />
    </>
  );
}
