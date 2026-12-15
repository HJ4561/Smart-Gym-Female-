// Import icons used by the membership page content.
import {
  MdDiamond,
  MdLockOpen,
  MdVerifiedUser,
  MdHealthAndSafety,
  MdCardMembership,
  MdToday,
  MdSchool,
  MdDiversity1,
} from "react-icons/md";

// Hero content of the membership page.
export const membershipHero = {
  // Tag above the headline.
  tag: "Membership Privileges",
  // Tag icon.
  tagIcon: MdDiamond,
  // Headline.
  title: "Choose your power.",
  // Highlighted phrase.
  highlight: "your power.",
  // Supporting paragraph.
  description:
    "Simple plans. No hidden fees. Tailored specifically to your lifestyle, physiological body goals, and total cultural privacy in Al Kharj.",
  // Trust pills.
  pills: [
    { icon: MdLockOpen, label: "Zero Lock-in Contracts" },
    { icon: MdVerifiedUser, label: "100% Female-Only Space" },
    { icon: MdHealthAndSafety, label: "Complimentary InBody 570 Scans" },
  ],
  // Hero photograph.
  image: "about/story.webp",
  // Focal point of the photo inside the hero frame, so the main subject is never cut off.
  imageClass: "object-[50%_50%]",
  // Hero photograph description.
  imageAlt:
    "Modern SMARTGYM interior with dumbbell racks, stability balls and a sprint track",
  // Overlay title.
  overlayTitle: "An-Nuzha Sanctuary",
  // Overlay caption.
  overlayCaption: "Al Kharj, Saudi Arabia",
  // Overlay rating.
  overlayRating: "4.9/5",
};

// Content of the plans section; the plans themselves are loaded from the API.
export const membershipPlans = {
  // Billing periods offered in the toggle; "months" feeds the price calculation.
  cycles: [
    { id: "monthly", label: "Monthly", months: 1 },
    { id: "quarterly", label: "Quarterly", months: 3 },
    { id: "yearly", label: "Yearly", months: 12 },
  ],
  // Period selected when the page loads.
  defaultCycle: "quarterly",
  // Promise shown below the toggle.
  promise:
    "All plans are backed by our transparent 7-day satisfaction promise.",
};

// Texts shown while the plans are loading, when they fail to load and when none are available.
export const plansStates = {
  // Shown while the request is running.
  loading: "Loading membership plans...",
  // Shown when the request fails.
  error: "We could not load the membership plans right now. Please try again.",
  // Shown when the backend returns no active plan.
  empty: "Membership plans will be announced soon. Contact us on WhatsApp for details.",
};

// Content of the comparison table.
export const membershipComparison = {
  // Section tag.
  tag: "Detailed Overview",
  // Headline.
  title: "Compare all privileges.",
  // Highlighted phrase.
  highlight: "privileges.",
  // Supporting text.
  subtitle:
    "Transparent inclusions with zero hidden clauses. Everything you need to select the optimal tier for your schedule.",
  // Label of the first column.
  featureColumnLabel: "Features & Privileges",
  // Label of the row that compares the longest allowed visit.
  visitRowLabel: "Longest single visit",
};

// Content of the extra offers section.
export const membershipOffers = {
  // Section tag.
  tag: "Extra Offers",
  // Headline.
  title: "Experience SMARTGYM your way.",
  // Highlighted phrase.
  highlight: "SMARTGYM",
  // Supporting text.
  subtitle:
    "Flexible passes and community credits to experience our sanctuary before a full seasonal commitment.",
  // Offer cards.
  items: [
    {
      icon: MdCardMembership,
      title: "Free Trial Pass",
      text: "Complimentary 1-day pass with a 30-min InBody body-composition scan for first-time visitors.",
      ctaLabel: "Claim Pass",
      primary: true,
    },
    {
      icon: MdToday,
      title: "Single Day Pass",
      text: "PKR 2,500 for full day access to Olympic weights, premium cardio, and any open group class.",
      ctaLabel: "Get Day Pass",
    },
    {
      icon: MdSchool,
      title: "Student Discount",
      text: "15% off any quarterly or annual tier with a valid female student verification card (LUMS, IBA, etc.).",
      ctaLabel: "Apply Student",
    },
    {
      icon: MdDiversity1,
      title: "Bring a Friend",
      text: "Refer a friend and both receive PKR 3,000 credit towards specialized reformer classes or PT packages.",
      ctaLabel: "Refer Friend",
    },
  ],
};

// Content of the FAQ section.
export const membershipFaq = {
  // Section tag.
  tag: "Frequently Asked Questions",
  // Headline.
  title: "Everything you need to know about joining.",
  // Highlighted phrase.
  highlight: "joining.",
  // Questions and answers.
  items: [
    {
      question: "Can I freeze my membership if I travel or during Ramadan?",
      answer:
        "Yes! Quarterly members can pause for up to 30 days, and Annual members up to 60 days with zero penalty. Simply notify our front desk concierge via WhatsApp 48 hours in advance so we can safely adjust your billing cycle.",
    },
    {
      question: "Is there a registration or joining fee?",
      answer:
        "No. At SMARTGYM, we believe in honest pricing. What you see is what you pay—no admission charges, card issuance penalties, or maintenance surcharges.",
    },
    {
      question: "Are there really no male staff or trainers ever present?",
      answer:
        "Guaranteed 100%. Our facilities operate with an exclusively female ecosystem: trainers, front desk officers, nutritionists, cleaners, and security screeners are all women. Full frosted glazing and private double-entry doors ensure privacy at all times.",
    },
    {
      question: "What is your refund and cancellation policy?",
      answer:
        "We provide a 7-day unconditional refund window on quarterly and annual memberships. If SMARTGYM doesn't feel like your safe fitness sanctuary, we process a 100% money-back refund on the spot.",
    },
  ],
};

// Content of the closing call to action.
export const membershipCta = {
  // Headline.
  title: "Ready to start?",
  // Highlighted phrase.
  highlight: "start?",
  // Description.
  description:
    "Take the first step towards a stronger, healthier you in Al Kharj's premier women-only fitness sanctuary.",
  // Primary button label.
  primaryLabel: "Join Now",
  // Secondary button label.
  secondaryLabel: "Talk to us on WhatsApp",
};
