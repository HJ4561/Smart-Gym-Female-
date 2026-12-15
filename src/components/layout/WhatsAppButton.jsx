// Import the WhatsApp logo icon.
import { FaWhatsapp } from "react-icons/fa";
// Import the central configuration that owns the WhatsApp link.
import { siteConfig } from "../../config/siteConfig";
import { t as tr } from '../../i18n/translate';

// Round green button that opens a WhatsApp chat with the business number; three strong rings pulse outwards one after another to draw the visitor's attention.
export default function WhatsAppButton() {
  // Render the pulsing rings behind a link that opens the chat in a new tab.
  return (
    <div className="pointer-events-auto relative">
      {/* First ripple ring; reduced-motion visitors see a calm static halo instead of the animation. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-whatsapp/50 animate-wa-pulse motion-reduce:scale-125 motion-reduce:animate-none"
      />
      {/* Second ripple ring, started a third of a cycle later so the rings follow each other. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-whatsapp/40 animate-wa-pulse [animation-delay:0.7s] motion-reduce:scale-150 motion-reduce:animate-none"
      />
      {/* Third ripple ring, started two thirds of a cycle later for a continuous wave. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-whatsapp/30 animate-wa-pulse [animation-delay:1.4s] motion-reduce:scale-175 motion-reduce:animate-none"
      />
      {/* Chat link: the size grows slightly from the sm breakpoint so it stays easy to tap on phones and balanced on desktops. */}
      <a
        href={siteConfig.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={tr("Chat with SMARTGYM on WhatsApp")}
        className="relative grid size-12 place-items-center rounded-full bg-whatsapp text-white shadow-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-charcoal motion-reduce:transition-none sm:size-14"
      >
        <FaWhatsapp aria-hidden="true" className="size-7 sm:size-8" />
      </a>
    </div>
  );
}
