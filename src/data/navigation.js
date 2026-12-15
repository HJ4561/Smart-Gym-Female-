// Import route constants so no path is hard-coded.
import { ROUTES } from "../constants/routes";

// Primary navigation links displayed in the header.
export const NAV_LINKS = [
  // Landing page link.
  { label: "Home", to: ROUTES.HOME },
  // Facilities and about page link.
  { label: "Facilities", to: ROUTES.FACILITIES },
  // Programs page link.
  { label: "Services", to: ROUTES.SERVICES },
  // Pricing page link.
  { label: "Membership", to: ROUTES.MEMBERSHIP },
  // Articles page link.
  { label: "Insights", to: ROUTES.INSIGHTS },
  // Contact page link.
  { label: "Contact", to: ROUTES.CONTACT },
];
