// Import the star icon used by the rating card.
import { MdStar } from "react-icons/md";
// Import the SEO helper.
import Seo from "../components/layout/Seo";
// Import shared building blocks.
import PageHero from "../components/shared/PageHero";
import CTABanner from "../components/shared/CTABanner";
// Import the services page sections.
import LiveOffers from "../components/services/LiveOffers";
import WeeklySchedule from "../components/services/WeeklySchedule";
import PersonalTraining from "../components/services/PersonalTraining";
// Import the real member score.
import { useLiveScore } from "../hooks/useLiveScore";
// Import data and constants.
import { servicesHero, servicesCta } from "../data/services";
import { t as tr } from '../i18n/translate';

// Services page: the real courses, 1-on-1 coaching and nutrition plans of the gym (from the backend, as on the male
// website), the weekly timetable and personal training. The old fixed "programs" list is gone.
export default function ServicesPage() {
  // The real average of approved member reviews; the rating card is hidden until there is one.
  const score = useLiveScore();

  // Render the sections in the order defined by the design.
  return (
    <>
      <Seo
        title={tr("Services")}
        description={tr("Courses, 1-on-1 coaching and personal nutrition plans at SMARTGYM, the women-only gym in Al Kharj.")}
      />
      <PageHero
        tag={servicesHero.tag}
        tagIcon={servicesHero.tagIcon}
        title={servicesHero.title}
        highlight={servicesHero.highlight}
        description={servicesHero.description}
        pills={servicesHero.pills}
        image={servicesHero.image}
        imageAlt={servicesHero.imageAlt}
      >
        {/* Community rating card floating over the photograph: the real score of approved member reviews. */}
        {score && (
          <div className="absolute bottom-3 right-3 rounded-2xl bg-white px-3 py-2 text-charcoal shadow-card-hover">
            <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-muted">
              <MdStar aria-hidden="true" className="size-3 text-gold" />
              {servicesHero.ratingLabel}
            </p>
            <p className="text-sm font-extrabold leading-tight">
              {score.avg.toFixed(1)} / 5.0{" "}
              <span className="text-[10px] font-medium text-muted">
                ({score.count} {score.count === 1 ? "review" : "reviews"})
              </span>
            </p>
          </div>
        )}
      </PageHero>

      {/* Courses, coaches and nutritionists, live from the gym. */}
      <LiveOffers />
      <WeeklySchedule />
      <PersonalTraining />
      <CTABanner
        variant="dark"
        tagIcon={servicesCta.tagIcon}
        title={servicesCta.title}
        highlight={servicesCta.highlight}
        description={servicesCta.description}
      />
    </>
  );
}
