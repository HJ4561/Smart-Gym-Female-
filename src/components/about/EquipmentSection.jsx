// Import icons.
import { MdCheck, MdTune } from "react-icons/md";
// Import shared pieces.
import Container from "../ui/Container";
import SectionTag from "../ui/SectionTag";
import HighlightedText from "../ui/HighlightedText";
import SmartImage from "../ui/SmartImage";
import Reveal from "../ui/Reveal";
import WordReveal from "../ui/WordReveal";
// Import data.
import { facilitiesEquipment } from "../../data/facilities";

// Equipment showcase with a photo and a short list of engineering highlights, both columns sharing one height.
export default function EquipmentSection() {
  // Pull the content into a short variable name.
  const equipment = facilitiesEquipment;
  // Count the words of the intro so the list is written right after it.
  const introWordCount = equipment.text.split(" ").length;
  // Render the photo with a badge next to the text and the check list.
  return (
    <section
      data-guide="equipment"
      aria-labelledby="equipment-title"
      className="bg-alabaster py-8 md:py-10"
    >
      <Container className="grid items-stretch gap-6 md:grid-cols-2 md:gap-8">
        {/* Photo column: a fixed height on phones, and the full height of the text column from tablets upward. */}
        <Reveal from="left" className="relative h-64 sm:h-80 md:h-auto md:min-h-80">
          {/* The photo fills the column and is clipped to the rounded frame. */}
          <div className="absolute inset-0 overflow-hidden rounded-3xl shadow-card">
            <SmartImage src={equipment.image} alt={equipment.imageAlt} />
            <span aria-hidden="true" className="image-fade absolute inset-0" />
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-[11px] font-bold">
              <MdTune aria-hidden="true" className="size-3.5" />
              {equipment.imageBadge}
            </span>
          </div>
        </Reveal>

        {/* Text column: its height decides the height of the photo beside it. */}
        <Reveal
          from="right"
          delay={0.15}
          className="flex flex-col items-start justify-center gap-3"
        >
          <div className="flex flex-col items-start gap-3">
            <SectionTag icon={equipment.tagIcon}>{equipment.tag}</SectionTag>
            <h2
              id="equipment-title"
              className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl"
            >
              <HighlightedText
                text={equipment.title}
                highlight={equipment.highlight}
              />
            </h2>
          </div>
          {/* Intro and list start very faint and fill in word by word as the section scrolls into view. */}
          <WordReveal blocks={[equipment.text]} />
          <WordReveal
            as="ul"
            blockAs="li"
            blocks={equipment.points}
            startOffset={introWordCount}
            className="flex flex-col gap-2"
            blockClassName="flex items-start gap-2 text-charcoal sm:text-xs"
            icon={
              <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-gold text-charcoal">
                <MdCheck aria-hidden="true" className="size-3" />
              </span>
            }
          />
        </Reveal>
      </Container>
    </section>
  );
}
