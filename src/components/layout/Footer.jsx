// Import the router link.
import { Link } from "react-router-dom";
// Import icons.
import {
  MdVerified,
  MdLocationOn,
  MdCall,
  MdMail,
  MdSchedule,
  MdArrowForward,
} from "react-icons/md";
import {
  FaInstagram,
  FaFacebookF,
  FaYoutube,
  FaWhatsapp,
} from "react-icons/fa";
// Import shared pieces.
import BrandLogo from "./BrandLogo";
import Container from "../ui/Container";
import Button from "../ui/Button";
import Reveal from "../ui/Reveal";
// Import data and configuration.
import { siteConfig } from "../../config/siteConfig";
import { NAV_LINKS } from "../../data/navigation";
import {
  footerCta,
  footerText,
  FOOTER_TRAINING_LINKS,
} from "../../data/footer";
import { t as tr } from '../../i18n/translate';

// Social profiles rendered as round icon buttons. The URLs come from the central configuration.
const SOCIAL_LINKS = [
  { label: "Instagram", href: siteConfig.socials.instagram, icon: FaInstagram },
  { label: "Facebook", href: siteConfig.socials.facebook, icon: FaFacebookF },
  { label: "YouTube", href: siteConfig.socials.youtube, icon: FaYoutube },
  { label: "WhatsApp", href: siteConfig.whatsappUrl, icon: FaWhatsapp },
];

// Shared style for footer column headings, coloured with the brand gold.
const headingClass = "mb-3 text-sm font-bold text-gold";
// Animated underline that grows from left to right on hover and keyboard focus.
const underlineClass =
  "bg-linear-to-r from-gold to-gold bg-size-[0%_1.5px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size,color] duration-300 ease-out hover:bg-size-[100%_1.5px] hover:text-gold focus-visible:bg-size-[100%_1.5px] focus-visible:text-gold";
// Shared style for footer links.
const linkClass = `inline-block text-white/75 ${underlineClass}`;
// Shared style for the small gold icon placed before each contact row.
const iconClass = "mt-0.5 size-4 shrink-0 text-gold";

// Site footer: call to action, brand block, link columns, contact details and the bottom bar.
export default function Footer() {
  // Read the opening hours from the central configuration.
  const { hours } = siteConfig;
  // Group the link columns so they can be rendered by one loop.
  const linkColumns = [
    { title: footerText.quickLinksTitle, links: NAV_LINKS },
    { title: footerText.trainingTitle, links: FOOTER_TRAINING_LINKS },
  ];

  // Render the footer with a responsive grid: one centred column on mobile, two columns on tablets and four columns on large screens.
  return (
    <footer
      data-guide="footer"
      className="mt-8 border-t-2 border-gold bg-charcoal text-white/80"
    >
      <Container className="pt-6">
        {/* Call-to-action row: stacked on mobile, side by side from the sm breakpoint. */}
        <div className="flex flex-col items-center gap-3 border-b border-white/10 pb-6 text-center sm:flex-row sm:justify-between sm:gap-6 sm:text-left">
          <Reveal from="left" className="min-w-0">
            <p className="text-base font-extrabold leading-snug text-white sm:text-lg">
              {footerCta.title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-white/70 sm:text-sm">
              {footerCta.description}
            </p>
          </Reveal>
          <Reveal from="right" delay={0.15}>
            <Button
              to={footerCta.buttonTo}
              data-mascot="footer-cta"
              icon={<MdArrowForward aria-hidden="true" className="size-4" />}
            >
              {footerCta.buttonLabel}
            </Button>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 gap-y-8 py-7 text-center sm:grid-cols-2 sm:gap-x-8 sm:text-left lg:grid-cols-[1.5fr_1fr_1fr_1.3fr] lg:gap-x-10">
          {/* Brand block: centred on mobile, left aligned from the sm breakpoint. */}
          <Reveal from="left" className="min-w-0">
            <BrandLogo light />
            <p className="mt-3 text-sm font-bold text-gold">
              {siteConfig.tagline}
            </p>
            <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-white/70 sm:mx-0">
              {siteConfig.description}
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-charcoal">
              <MdVerified
                aria-hidden="true"
                className="size-3.5 text-gold-dark"
              />
              {siteConfig.safeSpaceBadge}
            </span>
          </Reveal>

          {/* Link columns follow the grid: stacked on mobile, two per row on tablets. */}
          {linkColumns.map(({ title, links }, index) => (
            <Reveal
              as="nav"
              key={title}
              from="up"
              delay={0.1 + index * 0.12}
              aria-label={title}
              data-mascot={index === 0 ? "footer-links" : undefined}
              className="min-w-0"
            >
              <h2 className={headingClass}>{title}</h2>
              <ul className="space-y-2 text-xs">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}

          {/* Contact block with details and social icons. */}
          <Reveal from="right" delay={0.2} className="min-w-0">
            <h2 className={headingClass}>{footerText.contactTitle}</h2>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-start justify-center gap-2 sm:justify-start">
                <MdLocationOn aria-hidden="true" className={iconClass} />
                <span className="min-w-0 break-words text-white/75">
                  {siteConfig.locationShort}
                </span>
              </li>
              <li className="flex items-start justify-center gap-2 sm:justify-start">
                <MdCall aria-hidden="true" className={iconClass} />
                <a
                  href={siteConfig.phoneHref}
                  data-mascot="footer-phone"
                  className={`min-w-0 break-words text-white/75 ${underlineClass}`}
                >
                  {siteConfig.phone}
                </a>
              </li>
              <li className="flex items-start justify-center gap-2 sm:justify-start">
                <MdMail aria-hidden="true" className={iconClass} />
                <a
                  href={`mailto:${siteConfig.email}`}
                  className={`min-w-0 break-all text-white/75 ${underlineClass}`}
                >
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex items-start justify-center gap-2 sm:justify-start">
                <MdSchedule aria-hidden="true" className={iconClass} />
                <div className="min-w-0 space-y-0.5 text-white/75">
                  {hours.schedule.map(({ days, time }) => (
                    <p key={days}>
                      {days}: {time}
                    </p>
                  ))}
                </div>
              </li>
            </ul>

            {/* Round social icon buttons that open in a new tab. */}
            <ul
              aria-label={footerText.socialsLabel}
              data-mascot="footer-social"
              className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start"
            >
              {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid size-8 place-items-center rounded-full border border-gold/40 text-gold transition-all duration-300 hover:-translate-y-0.5 hover:border-gold hover:bg-gold hover:text-charcoal"
                  >
                    <Icon aria-hidden="true" className="size-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Container>

      {/* Bottom bar with the copyright notice and the closing note. */}
      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center gap-1 py-3 text-center text-[11px] text-white/60 sm:flex-row sm:justify-between sm:text-left">
          <Reveal as="p" from="left">
            © {new Date().getFullYear()} {siteConfig.brandName}. {tr("All rights reserved.")}
          </Reveal>
          <Reveal as="p" from="right" delay={0.1}>
            {footerText.bottomNote}
          </Reveal>
        </Container>
      </div>
    </footer>
  );
}
