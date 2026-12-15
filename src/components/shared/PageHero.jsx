// Import shared pieces.
import Container from "../ui/Container";
import SectionTag from "../ui/SectionTag";
import HighlightedText from "../ui/HighlightedText";
import InfoPill from "../ui/InfoPill";
import SmartImage from "../ui/SmartImage";
import Reveal from "../ui/Reveal";

// Dark rounded hero used at the top of every inner page.
export default function PageHero({
  tag,
  tagIcon,
  title,
  highlight,
  description,
  pills = [],
  image,
  imageAlt,
  children,
}) {
  // Render the hero panel with text on the left and a framed photo on the right.
  return (
    <section data-guide="hero" aria-labelledby="page-title" className="pt-4 sm:pt-6">
      <Container>
        <div className="hero-panel grid items-center gap-5 p-5 sm:p-7 md:grid-cols-[1.15fr_0.85fr]">
          {/* Decorative glow behind the text. */}
          <span aria-hidden="true" className="hero-glow" />
          <div className="relative z-10 flex flex-col items-start gap-3">
            <Reveal from="left">
              <SectionTag icon={tagIcon} className="bg-gold/20 text-gold">
                {tag}
              </SectionTag>
            </Reveal>
            <Reveal
              as="h1"
              from="left"
              delay={0.1}
              id="page-title"
              className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl"
            >
              <HighlightedText text={title} highlight={highlight} />
            </Reveal>
            <Reveal
              as="p"
              from="left"
              delay={0.2}
              className="max-w-lg text-xs leading-relaxed text-white/75 sm:text-sm"
            >
              {description}
            </Reveal>
            {/* Trust highlights displayed as small pills. */}
            <Reveal from="up" delay={0.3} className="flex flex-wrap gap-1.5">
              {pills.map((pill) => (
                <InfoPill key={pill.label} icon={pill.icon}>
                  {pill.label}
                </InfoPill>
              ))}
            </Reveal>
          </div>

          {/* Framed hero photograph with an optional overlay supplied as children; it enters from the right. */}
          <Reveal
            from="right"
            delay={0.15}
            duration={1.1}
            className="relative z-10 h-48 overflow-hidden rounded-2xl sm:h-56"
          >
            <SmartImage
              src={image}
              alt={imageAlt}
              className="object-top"
              loading="eager"
              fetchPriority="high"
            />
            <span aria-hidden="true" className="image-fade absolute inset-0" />
            {children}
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
