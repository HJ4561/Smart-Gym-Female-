// Import icons.
import { MdCheckCircle } from "react-icons/md";
// Import shared pieces.
import Container from "../ui/Container";
import Reveal from "../ui/Reveal";
import SectionHeading from "../shared/SectionHeading";
// Import data.
import { facilitiesWhy } from "../../data/facilities";

// Phase shifts of the travelling outline light; each card starts further round the circuit, so the light seems to pass from one card to the next.
const BEAM_PHASES = [
  "[--beam-delay:0s]",
  "[--beam-delay:-1.5s]",
  "[--beam-delay:-3s]",
  "[--beam-delay:-4.5s]",
];

// Four compact reassurance cards explaining the women-only promise; each outline carries a brown light that runs around the edge and fades out.
export default function WhyWomenOnly() {
  // Render the heading and the responsive grid of cards.
  return (
    <section
      data-guide="why-women"
      aria-labelledby="why-women-title"
      className="bg-alabaster py-8 md:py-10"
    >
      <Container>
        <SectionHeading
          id="why-women-title"
          tag={facilitiesWhy.tag}
          tagIcon={facilitiesWhy.tagIcon}
          title={facilitiesWhy.title}
          highlight={facilitiesWhy.highlight}
          className="mb-5"
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {facilitiesWhy.items.map(
            ({ icon: Icon, title, text, label }, index) => (
              <Reveal
                key={title}
                from="gather"
                delay={index * 0.12}
                className="grid"
              >
                <article
                  className={`beam-card flex flex-col rounded-2xl bg-white p-4 ${BEAM_PHASES[index % BEAM_PHASES.length]}`}
                >
                  {/* Heading row with a small icon next to the title. */}
                  <div className="flex items-center gap-2.5">
                    {/* Small rounded icon tile. */}
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gold-soft text-brown">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    {/* Card title. */}
                    <h3 className="text-sm font-bold leading-snug text-charcoal">
                      {title}
                    </h3>
                  </div>
                  {/* Description of the promise. */}
                  <p className="mt-3 flex-1 text-xs leading-relaxed text-muted">
                    {text}
                  </p>
                  {/* Proof line pinned to the bottom of the card, separated by a hairline. */}
                  <p className="mt-3 flex items-center gap-1.5 border-t border-brown/15 pt-3 text-[11px] font-bold text-brown">
                    <MdCheckCircle
                      aria-hidden="true"
                      className="size-4 shrink-0"
                    />
                    {label}
                  </p>
                </article>
              </Reveal>
            ),
          )}
        </div>
      </Container>
    </section>
  );
}
