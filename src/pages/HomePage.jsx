// Import the SEO helper.
import Seo from "../components/layout/Seo";
// Import the home page sections.
import HomeHero from "../components/home/HomeHero";
import WhyChooseUs from "../components/home/WhyChooseUs";
import ProgramsCarousel from "../components/home/ProgramsCarousel";
import HomeCoaches from "../components/home/HomeCoaches";
import TestimonialsSection from "../components/home/TestimonialsSection";
import PricingPreview from "../components/home/PricingPreview";
import GallerySection from "../components/home/GallerySection";
// Import shared building blocks and data.
import CTABanner from "../components/shared/CTABanner";
import { homeConsult } from "../data/home";

// Home page: only assembles the sections, all logic lives in the components.
export default function HomePage() {
  // Render the sections in the order defined by the design.
  return (
    <>
      <Seo
        title="Women-Only Fitness Sanctuary"
        description="Train in a private, safe and powerful women-only gym in Al Kharj, Saudi Arabia with elite certified female coaches."
      />
      <HomeHero />
      <WhyChooseUs />
      <ProgramsCarousel />
      <HomeCoaches />
      <TestimonialsSection />
      <PricingPreview />
      <GallerySection />
      {/* Free consultation banner placed last, directly above the footer. */}
      <CTABanner
        variant="dark"
        tag={homeConsult.tag}
        title={homeConsult.title}
        highlight={homeConsult.highlight}
        description={homeConsult.description}
      />
    </>
  );
}
