// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import PanelCard from "../member-shared/PanelCard";
import FacilityAddonRow from "./FacilityAddonRow";
// Import texts.
import { membershipText } from "../../data/member/membership";

// Card that lists the facility add-ons of the member.
// A failed request replaces the card by a short line with a retry button; an empty list keeps the card and says so.
export default function FacilityAddonsCard({ items, failed, onRetry }) {
  // Read the texts of the card.
  const { addons, retryLabel, retryIcon: RetryIcon } = membershipText;
  const {
    eyebrow,
    eyebrowIcon: EyebrowIcon,
    title,
    description,
    emptyMessage,
    failedMessage,
  } = addons;

  // A failed request leaves only a short line and a retry button.
  if (failed) {
    return (
      <Reveal from="up" distance={30} duration={0.6}>
        <PanelCard
          role="alert"
          className="flex flex-col items-start gap-2 text-xs text-muted"
        >
          <p>{failedMessage}</p>
          <Button
            type="button"
            size="xs"
            variant="dark"
            onClick={onRetry}
            icon={<RetryIcon aria-hidden="true" />}
          >
            {retryLabel}
          </Button>
        </PanelCard>
      </Reveal>
    );
  }

  // Render the heading and the list, or the empty message.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard
        as="section"
        aria-label={title}
        className="@container flex flex-col gap-3 border-t-4 border-gold"
      >
        <div>
          <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            <EyebrowIcon aria-hidden="true" className="size-3.5" />
            {eyebrow}
          </p>
          <h2 className="text-base font-extrabold leading-tight sm:text-lg">
            {title}
          </h2>
          <p className="mt-0.5 text-[11px] text-muted sm:text-xs">
            {description}
          </p>
        </div>
        {items.length === 0 ? (
          <p className="rounded-2xl bg-alabaster p-4 text-center text-xs text-muted">
            {emptyMessage}
          </p>
        ) : (
          <ul className="grid gap-2 @3xl:grid-cols-2">
            {items.map((item) => (
              <FacilityAddonRow key={item.id} item={item} />
            ))}
          </ul>
        )}
      </PanelCard>
    </Reveal>
  );
}
