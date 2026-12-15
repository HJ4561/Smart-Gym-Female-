// Import icons.
import { MdChat } from "react-icons/md";
// Import the SEO helper.
import Seo from "../components/layout/Seo";
// Import shared building blocks.
import PageHero from "../components/shared/PageHero";
import CTABanner from "../components/shared/CTABanner";
import FaqSection from "../components/shared/FaqSection";
import Button from "../components/ui/Button";
import Container from "../components/ui/Container";
import Reveal from "../components/ui/Reveal";
// Import the contact page sections.
import ContactFormCard from "../components/contact/ContactFormCard";
import ContactChipsTimeline from "../components/contact/ContactChipsTimeline";
import ContactMapCard from "../components/contact/ContactMapCard";
// Import data and configuration.
import { contactHero, contactFaq, contactCta } from "../data/contact";
import { siteConfig } from "../config/siteConfig";
import { t as tr } from '../i18n/translate';

// Contact page: assembles the sections only.
export default function ContactPage() {
  // Render the sections in the order defined by the design.
  return (
    <>
      <Seo
        title={tr("Contact")}
        description={tr("Book a free trial at SMARTGYM, call our female concierge team or chat on WhatsApp. Find us in An-Nuzha, Al Kharj, Saudi Arabia.")}
        faq={contactFaq.items}
      />
      <PageHero
        tag={contactHero.tag}
        title={contactHero.title}
        highlight={contactHero.highlight}
        description={contactHero.description}
        pills={contactHero.pills}
        image={contactHero.image}
        imageAlt={contactHero.imageAlt}
      >
        {/* Live desk status floating over the photograph. */}
        <div className="absolute bottom-3 left-3 rounded-full bg-charcoal/80 px-3 py-1.5 text-[11px] backdrop-blur">
          <span className="font-bold text-gold">
            ● {contactHero.overlayTitle}
          </span>
          <span className="ml-1.5 text-white/70">
            {contactHero.overlayCaption}
          </span>
        </div>
      </PageHero>

      {/* Main block: booking form on one side and the waving contact chips on the other. */}
      <section
        data-guide="form"
        aria-label={tr("Book a trial and contact details")}
        className="py-8"
      >
        <Container>
          <div className="grid gap-4 rounded-3xl bg-white p-3 shadow-card sm:p-4 lg:grid-cols-2 lg:gap-6">
            <Reveal from="left" className="grid min-w-0">
              <ContactFormCard />
            </Reveal>
            <Reveal from="right" delay={0.15} className="grid min-w-0">
              <ContactChipsTimeline />
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Wide studio map below the main block. */}
      <section
        data-guide="map"
        aria-label={tr("Studio location")}
        className="bg-alabaster py-8 md:py-10"
      >
        <Container>
          <Reveal from="zoom" duration={1}>
            <ContactMapCard />
          </Reveal>
        </Container>
      </section>
      <FaqSection
        idPrefix="contact-faq"
        tag={contactFaq.tag}
        title={contactFaq.title}
        highlight={contactFaq.highlight}
        items={contactFaq.items}
      />
      <CTABanner
        showContact={false}
        tag={contactCta.tag}
        title={contactCta.title}
        description={contactCta.description}
      >
        <Button
          href={siteConfig.whatsappUrl}
          variant="dark"
          icon={<MdChat aria-hidden="true" />}
        >
          {contactCta.ctaLabel}
        </Button>
      </CTABanner>
    </>
  );
}
