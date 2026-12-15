// Import shared pieces.
import Container from "../ui/Container";
import Accordion from "../ui/Accordion";
import SectionHeading from "./SectionHeading";

// Centred FAQ block made of a heading and a single-open accordion.
export default function FaqSection({
  id,
  tag,
  title,
  highlight,
  items,
  idPrefix,
}) {
  // Render the section with an anchor id so other pages can deep link to it.
  return (
    <section
      data-guide="faq"
      id={id}
      aria-labelledby={`${idPrefix}-title`}
      className="py-5 md:py-6"
    >
      <Container className="max-w-3xl">
        <SectionHeading
          id={`${idPrefix}-title`}
          tag={tag}
          title={title}
          highlight={highlight}
          className="mb-3"
          titleClassName="text-xl sm:text-2xl"
        />
        <Accordion items={items} idPrefix={idPrefix} />
      </Container>
    </section>
  );
}
