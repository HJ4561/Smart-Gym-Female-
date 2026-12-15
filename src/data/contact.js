// Import icons used by the contact page content.
import {
  MdVerifiedUser,
  MdSentimentVerySatisfied,
  MdBolt,
  MdEventAvailable,
  MdChat,
  MdMarkEmailRead,
  MdSchedule,
  MdSpa,
  MdPhoneAndroid,
  MdLocationOn,
} from "react-icons/md";
// Import the central configuration that owns every contact detail.
import { siteConfig } from "../config/siteConfig";

// Hero content of the contact page.
export const contactHero = {
  // Tag above the headline.
  tag: "Contact & Concierge",
  // Headline.
  title: "Let's get you started.",
  // Highlighted phrase.
  highlight: "get you started.",
  // Supporting paragraph.
  description:
    "Have a question or ready to experience our private women-only sanctuary? Reach out directly or reserve your complimentary first workout session. Our female concierge team is here for you.",
  // Trust pills.
  pills: [
    { icon: MdVerifiedUser, label: "100% Female Concierge" },
    { icon: MdSentimentVerySatisfied, label: "Zero Sales Pressure" },
    { icon: MdBolt, label: "Instant WhatsApp Support" },
  ],
  // Hero photograph.
  image: "about/zone-changing.webp",
  // Focal point of the photo inside the hero frame, so the main subject is never cut off.
  imageClass: "object-[50%_10%]",
  // Hero photograph description.
  imageAlt:
    "Smiling woman choosing an outfit at a row of private yellow lockers",
  // Overlay title.
  overlayTitle: "Concierge Desk Live",
  // Overlay caption.
  overlayCaption: siteConfig.hours.summary,
};

// Content of the booking form card.
export const contactForm = {
  // Tag icon.
  tagIcon: MdEventAvailable,
  // Tag text.
  tag: "Complimentary Discovery Visit",
  // Form title.
  title: "Book your free trial",
  // Form description.
  description:
    "Reserve a 1-day pass + complimentary InBody 570 biometric scan.",
  // Label of the department chips.
  topicLabel: "Inquiry Domain / Department",
  // Label of the sub-topic dropdown.
  subtopicLabel: "Sub-Topic",
  // Departments and their sub-topics; the values must match the zod schema, and apiValue is the topic code sent to the backend.
  topics: [
    {
      // Internal value used by the form and the schema.
      value: "membership",
      // Text shown on the chip.
      label: "Membership",
      // Topic code expected by the backend.
      apiValue: "MEMBERSHIP",
      // Sub-topics offered after this department is selected.
      subtopics: [
        { value: "tiers-upgrades", label: "Tiers & Upgrades" },
        { value: "freezes-travel-holds", label: "Freezes & Travel Holds" },
        { value: "guest-passes", label: "Guest Passes" },
        {
          value: "corporate-fleet-licensing",
          label: "Corporate Fleet Licensing",
        },
      ],
    },
    {
      value: "biometrics",
      label: "Biometrics",
      apiValue: "BIOMETRICS",
      subtopics: [
        { value: "sensor-pairing", label: "Sensor Pairing" },
        { value: "pass-iris-issues", label: "Pass / Iris Issues" },
        { value: "telemetry-data-export", label: "Telemetry Data Export" },
        { value: "hardware-serials", label: "Hardware Serials" },
      ],
    },
    {
      value: "private-coach",
      label: "Private Coach",
      apiValue: "PRIVATE COACH",
      subtopics: [
        { value: "private-coaching-match", label: "Private Coaching Match" },
        { value: "program-audit", label: "Program Audit" },
        { value: "small-group-sessions", label: "Small Group Sessions" },
      ],
    },
    {
      value: "billing-ops",
      label: "Billing & Ops",
      apiValue: "BILLING & OPS",
      subtopics: [
        { value: "invoice-query", label: "Invoice Query" },
        { value: "payment-methods", label: "Payment Methods" },
        { value: "refund-status", label: "Refund Status" },
        { value: "arena-slot-billing", label: "Arena Slot Billing" },
      ],
    },
  ],
  // Preferred time options (values must match the zod schema).
  times: [
    { value: "morning", label: "Morning (7 AM - 11 AM)" },
    { value: "afternoon", label: "Afternoon (11 AM - 4 PM)" },
    { value: "evening", label: "Evening (4 PM - 11 PM)" },
  ],
  // Submit button label.
  submitLabel: "Confirm Free Trial Booking",
  // Privacy note.
  privacy:
    "Your information is 100% private and protected. We strictly respect female privacy.",
};

// Texts shown below the booking form after a submission.
export const contactResultText = {
  // Shown when the request was accepted by the backend.
  success:
    "Thank you! Our concierge will contact you shortly to confirm your free trial.",
  // Shown when the request could not be delivered for any other reason.
  error:
    "We could not send your request right now. Please try WhatsApp or call us.",
  // Shown when the backend refuses the request because too many were sent from the same address.
  rateLimited:
    "You have sent several requests already. Please try again later or reach us on WhatsApp.",
};

// Content of the map card next to the booking form.
export const contactMap = {
  // Accessible title of the embedded map.
  mapTitle: "SMARTGYM studio location on Google Maps",
  // Studio name exactly as listed on Google Maps in Arabic.
  localName: "سمارت جيم ليدز",
  // Accessible label of the button that opens the studio in Google Maps.
  directionsLabel: "Open the studio in Google Maps",
};

// Content of the FAQ section.
export const contactFaq = {
  // Section tag.
  tag: "Frequently asked questions",
  // Headline.
  title: "Everything you need to know.",
  // Highlighted phrase.
  highlight: "need to know.",
  // Questions and answers.
  items: [
    {
      question: "Where is the gym located and is it women-only?",
      answer:
        "We are in the An-Nuzha district of Al Kharj, on Imam Muhammad bin Abdulwahhab Street next to Al-Birr Charity Society. The gym is exclusively for women, so you can train in complete privacy.",
    },
    {
      question: "Do I need to book a trial pass in advance?",
      answer:
        "Yes, to preserve our intimate environment and adhere to strict security protocols, all trial guests must book their spot at least 2 hours prior to arrival.",
    },
    {
      question: "What should I bring to my first trial session?",
      answer:
        "Just bring comfortable workout attire and athletic training shoes. We provide complimentary digital lockers, Dyson hair styling tools, organic shower amenities, chilled electrolyte towels, and infused water.",
    },
    {
      question: "What are your opening hours?",
      answer: `We are open every day: ${siteConfig.hours.schedule
        .map(({ days, time }) => `${days} ${time}`)
        .join(", ")}.`,
    },
  ],
};

// Content of the closing call to action.
export const contactCta = {
  // Banner tag.
  tag: "Direct Head Coach Access",
  // Headline.
  title: "Your stronger self is one message away.",
  // Highlighted phrase (none, the banner stays charcoal on gold).
  highlight: "",
  // Description.
  description:
    "Have specific questions about personal training, membership freeze, or privacy protocols? Speak directly with our Head Coach today.",
  // Button label.
  ctaLabel: "Chat With Us on WhatsApp",
  // Banner icon.
  tagIcon: MdSpa,
};

// Content of the flag-shaped contact chips shown beside the booking form.
export const contactChips = {
  // Accessible label of the chip list.
  label: "Contact details and opening hours",
  // One chip per contact detail; links are optional so plain information can be shown too.
  items: [
    // Business phone number, which is also the WhatsApp number.
    {
      icon: MdPhoneAndroid,
      caption: "Phone & WhatsApp",
      value: siteConfig.phone,
      href: siteConfig.phoneHref,
    },
    // WhatsApp chat.
    {
      icon: MdChat,
      caption: "WhatsApp",
      value: "Chat with our team",
      href: siteConfig.whatsappUrl,
    },
    // General email address.
    {
      icon: MdMarkEmailRead,
      caption: "Email",
      value: siteConfig.email,
      href: `mailto:${siteConfig.email}`,
    },
    // One chip for each group of opening days.
    ...siteConfig.hours.schedule.map(({ days, time }) => ({
      icon: MdSchedule,
      caption: days,
      value: time,
    })),
    // Studio location on Google Maps.
    {
      icon: MdLocationOn,
      caption: "Find Us",
      value: "Open in Google Maps",
      href: siteConfig.mapDirectionsUrl,
    },
  ],
};
