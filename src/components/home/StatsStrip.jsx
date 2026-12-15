// Import shared pieces.
import Container from "../ui/Container";
import CountUp from "../ui/CountUp";
import Reveal from "../ui/Reveal";
// Import the hook that reports when the strip has scrolled into view.
import { useInViewOnce } from "../../hooks/useInViewOnce";
// Import data.
import { homeStats } from "../../data/home";
import { t as tr } from '../../i18n/translate';

// Compact band with the four headline statistics, placed directly below the hero so it appears when the visitor starts to scroll.
export default function StatsStrip() {
  // Watch the list so the entrance and the counting start together once it is visible.
  const { ref, inView } = useInViewOnce(0.5);

  // Render the statistics on the same charcoal colour the hero fades into.
  return (
    <section
      data-guide="stats"
      aria-label={tr("SMARTGYM at a glance")}
      className="bg-charcoal pb-6 pt-2 sm:pb-8"
    >
      <Container>
        {/* Four equal columns on every screen size, separated by thin vertical dividers. */}
        <ul
          ref={ref}
          data-mascot="stats-strip"
          className="mx-auto grid max-w-3xl grid-cols-4 divide-x divide-white/15 rounded-xl border border-white/15 py-3 sm:py-4"
        >
          {homeStats.map((stat, index) => (
            <Reveal
              as="li"
              key={stat.label}
              // The two outer statistics enter from the sides and the two inner ones rise from below.
              from={index === 0 ? "left" : index === homeStats.length - 1 ? "right" : "up"}
              delay={index * 0.12}
              distance={index === 0 || index === homeStats.length - 1 ? 120 : 60}
              className="px-1.5 text-center sm:px-3"
            >
              {/* Value in the brand gold that counts up from zero. */}
              <p className="text-lg font-extrabold leading-none text-gold sm:text-2xl">
                <CountUp value={stat.value} active={inView} />
              </p>
              {/* Short uppercase label under the value; it wraps onto two lines on narrow phones. */}
              <p className="mt-1.5 text-[9px] font-semibold uppercase leading-tight tracking-wide text-white/65 sm:text-[11px] sm:tracking-wider">
                {stat.label}
              </p>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
