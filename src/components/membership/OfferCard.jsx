// Import the shared button used for the call to action.
import Button from "../ui/Button";
// Import the route anchors so the button target is never hard-coded.
import { ANCHORS } from "../../constants/routes";

// Dark card for one extra offer: title and icon on top, the description right below them, then a numbered tab and the action button at the bottom.
export default function OfferCard({ offer, index }) {
  // Pull the offer fields out of the data object; the icon is renamed so it can be used as a component.
  const { icon: Icon, title, text, ctaLabel, primary } = offer;
  // Convert the zero-based position into a two-digit label such as "01" or "04".
  const number = String(index + 1).padStart(2, "0");

  // Render the card surface, the soft glow, the content block and the footer with tab and button.
  return (
    // Card surface; its bottom-left corner stays square because the numbered tab covers it. No fixed height, so there is no empty gap.
    <article className="relative isolate flex flex-col gap-3 overflow-hidden rounded-2xl rounded-bl-none bg-charcoal">
      {/* Soft gold glow behind the icon that gives the dark surface some depth. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 -z-10 size-36 rounded-full bg-gold/25 blur-2xl"
      />

      {/* Content block: header row with title and icon, followed directly by the description. */}
      <div className="flex flex-col gap-2 px-3 pt-3">
        {/* Header row with the offer title on the left and its icon badge on the right. */}
        <div className="flex items-start justify-between gap-2">
          {/* Offer title limited to two lines so long titles never push into the icon. */}
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-white">
            {title}
          </h3>
          {/* Frosted round badge that holds the offer icon. */}
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/15 text-gold">
            <Icon aria-hidden="true" className="size-4" />
          </span>
        </div>
        {/* Short explanation of the offer, placed right under the title at full card width. */}
        <p className="text-xs leading-relaxed text-white/75">{text}</p>
      </div>

      {/* Footer row pinned to the bottom: numbered tab on the left and the call to action on the right. */}
      <div className="mt-auto flex items-end">
        {/* Numbered tab cut into the corner of the card. */}
        <span aria-hidden="true" className="card-notch">
          {number}
        </span>

        {/* Call to action that scrolls to the booking form; the first offer is highlighted. */}
        <div className="min-w-0 flex-1 pb-3 pl-4 pr-3">
          <Button
            to={ANCHORS.BOOKING_FORM}
            data-mascot="offer-book"
            variant={primary ? "primary" : "soft"}
            size="sm"
            className="w-full"
          >
            {ctaLabel}
          </Button>
        </div>
      </div>
    </article>
  );
}
