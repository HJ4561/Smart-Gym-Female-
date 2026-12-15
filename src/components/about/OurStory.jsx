// Import shared pieces.
import Container from "../ui/Container";
import SectionTag from "../ui/SectionTag";
import HighlightedText from "../ui/HighlightedText";
import SmartImage from "../ui/SmartImage";
import Reveal from "../ui/Reveal";
import WordReveal from "../ui/WordReveal";
// Import data.
import { facilitiesStory } from "../../data/facilities";

// Story section with a photo on the left and the founding story on the right, both columns sharing one height.
export default function OurStory() {
  // Pull the story content into a short variable name.
  const story = facilitiesStory;
  // Render the photo on the left and the text on the right.
  return (
    <section data-guide="story" aria-labelledby="story-title" className="py-8 md:py-10">
      <Container className="grid items-stretch gap-6 md:grid-cols-2 md:gap-8">
        {/* Photo column: a fixed height on phones, and the full height of the text column from tablets upward. */}
        <Reveal from="left" className="relative h-64 sm:h-80 md:h-auto md:min-h-80">
          {/* The photo fills the column and is clipped to the rounded frame. */}
          <div className="absolute inset-0 overflow-hidden rounded-3xl shadow-card">
            <SmartImage src={story.image} alt={story.imageAlt} />
          </div>
          {/* Floating card with the founding year. */}
          <div className="absolute -bottom-3 left-3 max-w-56 rounded-2xl bg-white p-3 shadow-card-hover">
            <p className="text-xs font-extrabold text-gold-dark">
              {story.badgeTitle}
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-muted">
              {story.badgeText}
            </p>
          </div>
        </Reveal>

        {/* Text column: its height decides the height of the photo beside it. */}
        <Reveal
          from="right"
          delay={0.15}
          className="flex flex-col items-start justify-center gap-3"
        >
          <div className="flex flex-col items-start gap-3">
            <SectionTag icon={story.tagIcon}>{story.tag}</SectionTag>
            <h2
              id="story-title"
              className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl"
            >
              <HighlightedText text={story.title} highlight={story.highlight} />
            </h2>
          </div>
          {/* Paragraphs start very faint and fill in word by word as the section scrolls into view. */}
          <WordReveal
            blocks={story.paragraphs}
            className="flex flex-col gap-3"
          />
        </Reveal>
      </Container>
    </section>
  );
}
