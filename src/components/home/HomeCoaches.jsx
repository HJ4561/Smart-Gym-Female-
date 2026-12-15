// Import icons.
import { MdSportsMartialArts } from "react-icons/md";
// Import shared pieces.
import Container from "../ui/Container";
import AsyncState from "../ui/AsyncState";
import SectionHeading from "../shared/SectionHeading";
import CoachCarousel from "./CoachCarousel";
// Import the hook that provides the coaches to show.
import { useCoaches } from "../../hooks/useCoaches";
// Import data and constants.
import { homeCoaches } from "../../data/home";
import { ANCHORS } from "../../constants/routes";

// Featured coaches presented on a circular 3D carousel with a booking button on each info card.
export default function HomeCoaches() {
  // Load the verified coaches; the curated coaches are used when there are none or the request fails.
  const { coaches, loading } = useCoaches(homeCoaches.items);
  // Render the heading and the carousel, or a loader while the coaches are loading.
  return (
    <section data-guide="coaches" aria-labelledby="coaches-title" className="py-6 md:py-8">
      <Container>
        <SectionHeading
          id="coaches-title"
          tag={homeCoaches.tag}
          tagIcon={MdSportsMartialArts}
          title={homeCoaches.title}
          highlight={homeCoaches.highlight}
          subtitle={homeCoaches.subtitle}
          className="mb-4"
        />
        <AsyncState loading={loading} loadingLabel={homeCoaches.loadingLabel}>
          <CoachCarousel
            coaches={coaches}
            labels={homeCoaches.controls}
            ctaLabel={homeCoaches.ctaLabel}
            ctaTo={ANCHORS.BOOKING_FORM}
            compact
          />
        </AsyncState>
      </Container>
    </section>
  );
}
