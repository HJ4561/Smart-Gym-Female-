// Import shared pieces.
import Container from "../ui/Container";
import Reveal from "../ui/Reveal";
import SmartImage from "../ui/SmartImage";
import SectionHeading from "../shared/SectionHeading";
// Import data.
import { homeGallery } from "../../data/home";

// Six-photo gallery of the studio.
export default function GallerySection() {
  // Render the heading and the responsive image grid.
  return (
    <section
      data-guide="gallery"
      aria-labelledby="gallery-title"
      className="bg-alabaster py-8 md:py-10"
    >
      <Container>
        <SectionHeading
          id="gallery-title"
          tag={homeGallery.tag}
          title={homeGallery.title}
          highlight={homeGallery.highlight}
          subtitle={homeGallery.subtitle}
          className="mb-5"
        />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {homeGallery.items.map((photo, index) => (
            <Reveal
              key={photo.src}
              // Photos slide in from the side of their column, one after another.
              from={index % 2 === 0 ? "left" : "right"}
              delay={index * 0.08}
              className="h-32 overflow-hidden rounded-2xl sm:h-36"
            >
              <SmartImage
                src={photo.src}
                alt={photo.alt}
                className="transition-transform duration-300 hover:scale-105"
              />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
