// Import route constants so no path is hard-coded.
import { ROUTES, ANCHORS } from "../constants/routes";

// Content of the call-to-action row at the top of the footer.
export const footerCta = {
  // Short headline that invites visitors to take the next step.
  title: "Ready to feel strong, safe and supported?",
  // One-line supporting sentence under the headline.
  description: "Book a free trial class in our private, women-only studio.",
  // Label of the action button.
  buttonLabel: "Book Free Trial",
  // Destination of the action button.
  buttonTo: ANCHORS.BOOKING_FORM,
};

// Headings and static text used across the footer.
export const footerText = {
  // Heading of the main pages column.
  quickLinksTitle: "Quick Links",
  // Heading of the training and pricing column.
  trainingTitle: "Training & Plans",
  // Heading of the contact column.
  contactTitle: "Contact",
  // Accessible label of the social links group.
  socialsLabel: "Social media",
  // Closing sentence shown on the right side of the bottom bar.
  bottomNote:
    "A sanctuary engineered exclusively for women's strength and wellness.",
};

// Deep links into training, pricing and booking sections.
export const FOOTER_TRAINING_LINKS = [
  // Full list of programs.
  { label: "All Programs", to: ROUTES.SERVICES },
  // Weekly class timetable.
  { label: "Class Schedule", to: ANCHORS.SCHEDULE },
  // Personal training block.
  { label: "Personal Training", to: ANCHORS.PERSONAL_TRAINING },
  // Membership pricing.
  { label: "Pricing", to: ROUTES.MEMBERSHIP },
  // Membership frequently asked questions.
  { label: "FAQs", to: ANCHORS.MEMBERSHIP_FAQ },
  // Free trial booking form.
  { label: "Book a Free Trial", to: ANCHORS.BOOKING_FORM },
];
