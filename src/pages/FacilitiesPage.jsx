// Import the SEO helper.
import Seo from "../components/layout/Seo";
// Import shared building blocks.
import PageHero from "../components/shared/PageHero";
import CTABanner from "../components/shared/CTABanner";
// Import the facilities page sections.
import OurStory from "../components/about/OurStory";
import WhyWomenOnly from "../components/about/WhyWomenOnly";
import ZonesSection from "../components/about/ZonesSection";
import EquipmentSection from "../components/about/EquipmentSection";
import TeamSection from "../components/about/TeamSection";
import HygieneSection from "../components/about/HygieneSection";
// Import data and constants.
import { facilitiesHero, facilitiesCta } from "../data/facilities";
import { t as tr } from '../i18n/translate';

// Facilities page: assembles the sections only.
export default function FacilitiesPage() {
  // Render the sections in the order defined by the design.
  return (
    <>
      <Seo
        title={tr("About & Facilities")}
        description={tr("Explore SMARTGYM's private women-only studio: 8 dedicated zones, female-calibrated equipment and certified female specialists.")}
      />
      <PageHero
        tag={facilitiesHero.tag}
        tagIcon={facilitiesHero.tagIcon}
        title={facilitiesHero.title}
        highlight={facilitiesHero.highlight}
        description={facilitiesHero.description}
        pills={facilitiesHero.pills}
        image={facilitiesHero.image}
        imageAlt={facilitiesHero.imageAlt}
      >
        {/* Studio status card floating over the photograph. */}
        <div className="absolute bottom-3 left-3 rounded-full bg-charcoal/80 px-3 py-1.5 text-[11px] backdrop-blur">
          <span className="font-bold text-gold">
            {facilitiesHero.overlayTitle}
          </span>
          <span className="ml-1.5 text-white/70">
            {facilitiesHero.overlayCaption}
          </span>
        </div>
      </PageHero>
      <OurStory />
      <WhyWomenOnly />
      <ZonesSection />
      <EquipmentSection />
      <TeamSection />
      <HygieneSection />
      <CTABanner
        tag={facilitiesCta.tag}
        tagIcon={facilitiesCta.tagIcon}
        title={facilitiesCta.title}
        highlight={facilitiesCta.highlight}
        description={facilitiesCta.description}
      />
    </>
  );
}
