import { t as tr } from '../i18n/translate';
// Digits-only business number in international format (country code first, no plus sign or spaces); it feeds the WhatsApp link and the call link.
const BUSINESS_NUMBER = "966532021898";

// Build a WhatsApp chat URL with an optional pre-filled message.
export const getWhatsAppLink = (
  message = tr("Hello SMARTGYM, I would like to know more."),
) =>
  // Encode the message so spaces and punctuation are safe inside the query string.
  `https://wa.me/${BUSINESS_NUMBER}?text=${encodeURIComponent(message)}`;

// Single source of truth for brand, contact details and social links.
export const siteConfig = {
  // Public brand name shown in the logo, footer and page titles.
  brandName: "SMARTGYM",
  // Public address of the live website without a trailing slash; canonical links, the sitemap and social previews are built from it.
  // Set VITE_SITE_URL in the .env file of the hosting platform to change it without touching the code.
  siteUrl: (import.meta.env.VITE_SITE_URL ?? "https://smartgym.pk").replace(
    /\/+$/,
    "",
  ),
  // Preview image used by WhatsApp, Facebook, LinkedIn and X when a page does not set its own (file in the public folder, 1200 x 630).
  ogImage: "/og-image.jpg",
  // Description of the preview image for accessibility.
  ogImageAlt: tr("SMARTGYM logo with the tagline Strong. Private. Yours."),
  // Language and region of the content, used by the Open Graph locale tag.
  locale: "en_US",
  // Short brand tagline shown in the footer.
  tagline: tr("Strong. Private. Yours."),
  // Longer brand description used in the footer and default SEO description.
  description:
    "An elevated fitness sanctuary engineered exclusively for women's physiological strength, privacy, and long-term wellness.",
  // Compact certified badge text shown in the footer.
  safeSpaceBadge: "100% Women-Only Space",
  // Short location line used in the footer and hero.
  locationShort: tr("An-Nuzha District, Al Kharj, Saudi Arabia"),
  // Full street address shown on the contact page.
  addressFull:
    tr("Imam Muhammad bin Abdulwahhab Street, next to Al-Birr Charity Society, An-Nuzha, Al Kharj 16439"),
  // Business number shown to visitors; it is the same number that receives the WhatsApp chats.
  phone: "+966 53 202 1898",
  // Clickable tel: link built from the same business number.
  phoneHref: `tel:+${BUSINESS_NUMBER}`,
  // General enquiry email address.
  email: "hello@smartgym.pk",
  // Opening hours shown in the footer, the contact page and the FAQ.
  hours: {
    // Short line used where there is no room for the full timetable.
    summary: tr("Open 7 days a week"),
    // Opening window of each group of days, in the order shown to visitors.
    schedule: [
      { days: "Saturday", time: "11:00 AM – 11:00 PM" },
      { days: tr("Sunday – Wednesday"), time: "7:00 AM – 11:00 PM" },
      { days: "Thursday", time: "7:00 AM – 10:00 PM" },
      { days: "Friday", time: "3:00 PM – 11:00 PM" },
    ],
  },
  // Social media profiles linked from the footer and contact page.
  socials: {
    // Instagram profile URL.
    instagram: "https://www.instagram.com/smartgym.pk",
    // Facebook page URL.
    facebook: "https://www.facebook.com/smartgym.pk",
    // YouTube channel URL.
    youtube: "https://www.youtube.com/@smartgympk",
  },
  // Structured postal address used by Google (the schema.org markup). Keep it identical to the address shown on the contact page.
  address: {
    // Street line.
    street: tr("Imam Muhammad bin Abdulwahhab Street, An-Nuzha"),
    // City of the studio.
    city: tr("Al Kharj"),
    // Province of the studio.
    region: tr("Riyadh Province"),
    // Postal code of the studio.
    postalCode: "16439",
    // Two-letter country code.
    country: "SA",
  },
  // Exact position of the studio on the map.
  geo: {
    // Latitude of the studio.
    latitude: 24.1649857,
    // Longitude of the studio.
    longitude: 47.3371751,
  },
  // Visible Instagram handle used by the gallery button.
  instagramHandle: "@smartgym.pk",
  // Google Maps embed URL of the studio listing, so the map shows the red pin, the place name and the info card.
  mapEmbedUrl:
    "https://maps.google.com/maps?cid=17908163972835357312&hl=en&z=16&output=embed",
  // Google Maps link that opens turn-by-turn directions to the exact position of the studio.
  mapDirectionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=24.1649857%2C47.3371751",
  // WhatsApp chat URL generated from the number above.
  whatsappUrl: getWhatsAppLink(),
};
