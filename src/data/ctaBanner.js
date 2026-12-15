// Import icons used by the shared call-to-action banner.
import {
  MdVerified,
  MdCardGiftcard,
  MdLockOpen,
  MdSupportAgent,
} from "react-icons/md";

// Shared text and highlights displayed by every call-to-action banner on the site.
export const ctaBannerText = {
  // Label of the button that opens the contact page.
  contactLabel: "Contact Us",
  // Icon shown at the top of the action panel.
  panelIcon: MdSupportAgent,
  // Short heading of the action panel.
  panelTitle: "Speak with our team",
  // One-line supporting text of the action panel.
  panelCaption: "Our women-only concierge is happy to help.",
  // Accessible label of the list of studio promises.
  perksLabel: "Studio promises",
  // Short promises shown as pills inside the banner.
  perks: [
    // Privacy promise.
    { icon: MdVerified, label: "Women-only studio" },
    // Trial promise.
    { icon: MdCardGiftcard, label: "Free trial pass" },
    // Flexibility promise.
    { icon: MdLockOpen, label: "No lock-in contracts" },
  ],
};
