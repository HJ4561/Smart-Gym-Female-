// Import icons.
import { MdStar, MdChat } from "react-icons/md";
// Import the SEO helper.
import Seo from "../components/layout/Seo";
// Import shared building blocks.
import PageHero from "../components/shared/PageHero";
import CTABanner from "../components/shared/CTABanner";
import FaqSection from "../components/shared/FaqSection";
import Button from "../components/ui/Button";
// Import the membership page sections.
import PlansSection from "../components/membership/PlansSection";
import ComparisonTable from "../components/membership/ComparisonTable";
import ExtraOffers from "../components/membership/ExtraOffers";
// Import data, configuration and constants.
import {
  membershipHero,
  membershipFaq,
  membershipCta,
} from "../data/membership";
import { siteConfig } from "../config/siteConfig";
import { useLiveScore } from "../hooks/useLiveScore";
import { t as tr } from '../i18n/translate';

// Membership page: assembles the sections only.
export default function MembershipPage() {
  // The real average of approved member reviews (null until there is one).
  const score = useLiveScore();
  // Render the sections in the order defined by the design.
  return (
    <>
      <Seo
        title={tr("Membership")}
        description={tr("Transparent women-only gym membership plans in Al Kharj, Saudi Arabia. No hidden fees, no lock-in contracts and a 7-day money-back promise.")}
        faq={membershipFaq.items}
      />
      <PageHero
        tag={membershipHero.tag}
        tagIcon={membershipHero.tagIcon}
        title={membershipHero.title}
        highlight={membershipHero.highlight}
        description={membershipHero.description}
        pills={membershipHero.pills}
        image={membershipHero.image}
        imageAlt={membershipHero.imageAlt}
      >
        {/* Location card and rating floating over the photograph. */}
        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <div className="rounded-xl bg-charcoal/80 px-3 py-1.5 backdrop-blur">
            <p className="text-[11px] font-bold text-gold">
              {membershipHero.overlayTitle}
            </p>
            <p className="text-[10px] text-white/70">
              {membershipHero.overlayCaption}
            </p>
          </div>
          {/* The real average of approved member reviews; hidden until there is one. */}
          {score && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-charcoal">
              <MdStar aria-hidden="true" className="size-3.5 text-gold" />
              {score.avg.toFixed(1)}/5
            </span>
          )}
        </div>
      </PageHero>
      <PlansSection />
      <ComparisonTable />
      <ExtraOffers />
      <FaqSection
        id="faqs"
        idPrefix="membership-faq"
        tag={membershipFaq.tag}
        title={membershipFaq.title}
        highlight={membershipFaq.highlight}
        items={membershipFaq.items}
      />
      <CTABanner
        title={membershipCta.title}
        highlight={membershipCta.highlight}
        description={membershipCta.description}
      >
        <Button
          href={siteConfig.whatsappUrl}
          variant="light"
          icon={<MdChat aria-hidden="true" />}
        >
          {membershipCta.secondaryLabel}
        </Button>
      </CTABanner>
    </>
  );
}
