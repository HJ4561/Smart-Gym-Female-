// Import icons.
import { MdLocationOn, MdOpenInNew } from "react-icons/md";
// Import data and configuration.
import { contactMap } from "../../data/contact";
import { siteConfig } from "../../config/siteConfig";

// Embedded studio map with a floating info card that links to Google Maps.
export default function ContactMapCard() {
  // Read the opening hours from the central configuration.
  const { hours } = siteConfig;

  // Render a wide rectangular map card with a fixed height that grows on larger screens.
  return (
    <div className="relative h-80 w-full min-w-0 overflow-hidden rounded-3xl bg-white shadow-card sm:h-96">
      {/* Lazy-loaded embedded map. */}
      <iframe
        title={contactMap.mapTitle}
        src={siteConfig.mapEmbedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="absolute inset-0 size-full border-0"
      />

      {/* Floating info card pinned to the bottom of the map. */}
      <div className="absolute inset-x-2 bottom-2 flex items-center gap-3 rounded-2xl bg-charcoal/90 p-3 text-white shadow-hero backdrop-blur sm:inset-x-3 sm:bottom-3 sm:right-auto sm:max-w-xs">
        <MdLocationOn
          aria-hidden="true"
          className="size-5 shrink-0 text-gold"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold">
            {siteConfig.brandName}
          </p>
          {/* Studio name in Arabic as listed on Google Maps. */}
          <p
            lang="ar"
            dir="rtl"
            className="truncate text-start text-[11px] text-white/70"
          >
            {contactMap.localName}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-emerald-400">
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-emerald-400"
            />
            {hours.summary}
          </p>
        </div>
        {/* Round button that opens the studio in Google Maps. */}
        <a
          href={siteConfig.mapDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={contactMap.directionsLabel}
          className="grid size-8 shrink-0 place-items-center rounded-full bg-gold text-charcoal transition-transform duration-200 hover:-translate-y-0.5"
        >
          <MdOpenInNew aria-hidden="true" className="size-4" />
        </a>
      </div>
    </div>
  );
}
