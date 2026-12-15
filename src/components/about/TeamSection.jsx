// Import shared pieces.
import Container from "../ui/Container";
import AsyncState from "../ui/AsyncState";
import SectionHeading from "../shared/SectionHeading";
// Import the circular carousel shared with the home page.
import CoachCarousel from "../home/CoachCarousel";
// Import the hook that provides the coaches to show.
import { useCoaches } from "../../hooks/useCoaches";
// Import data and constants.
import { facilitiesTeam } from "../../data/facilities";
import { ANCHORS } from "../../constants/routes";

// Coaches presented on the compact variant of the circular 3D carousel used on the home page, with a consultation button on each info card.
export default function TeamSection() {
  // Load the verified coaches; the curated coaches are used when there are none or the request fails.
  const { coaches, loading } = useCoaches(facilitiesTeam.items);
  // Render the heading and the carousel, or a loader while the coaches are loading.
  return (
    <section data-guide="team" aria-labelledby="team-title" className="py-6 md:py-8">
      <Container>
        <SectionHeading
          id="team-title"
          tag={facilitiesTeam.tag}
          tagIcon={facilitiesTeam.tagIcon}
          title={facilitiesTeam.title}
          highlight={facilitiesTeam.highlight}
          subtitle={facilitiesTeam.subtitle}
          className="mb-4"
          titleClassName="text-xl sm:text-2xl"
        />
        <AsyncState loading={loading} loadingLabel={facilitiesTeam.loadingLabel}>
          <CoachCarousel
            coaches={coaches}
            labels={facilitiesTeam.controls}
            ctaLabel={facilitiesTeam.ctaLabel}
            ctaTo={ANCHORS.BOOKING_FORM}
            compact
          />
        </AsyncState>
      </Container>
    </section>
  );
}
