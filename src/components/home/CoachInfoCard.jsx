// Import the arrow icon used inside the booking button.
import { MdArrowForward } from "react-icons/md";
// Import shared pieces.
import Button from "../ui/Button";
// Import the class merging helper.
import { cn } from "../../utils/cn";

// Tilted 3D card that shows the details of the coach standing at the front of the ring; the compact variant uses a narrower card with smaller padding and text.
export default function CoachInfoCard({
  // Coach content (name, role, bio, tags and badge).
  coach,
  // Label of the booking button.
  ctaLabel,
  // Route of the booking form.
  ctaTo,
  // Whether to render the smaller variant.
  compact = false,
}) {
  // Render the details; the card is remounted for every coach so its entrance animation plays again.
  return (
    <article
      className={cn(
        "coach-info",
        compact && "w-[min(100%,18rem)] gap-1.5 p-3 lg:p-4",
      )}
    >
      <span className="inline-flex w-fit rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-bold text-charcoal">
        {coach.badge}
      </span>
      <h3
        className={cn(
          "font-extrabold leading-tight",
          compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl",
        )}
      >
        {coach.name}
      </h3>
      <p
        className={cn(
          "font-semibold text-gold-dark",
          compact ? "text-xs" : "text-sm",
        )}
      >
        {coach.role}
      </p>
      <p
        className={cn(
          "text-xs leading-relaxed text-muted",
          !compact && "sm:text-sm",
        )}
      >
        {coach.bio}
      </p>
      {/* Credential tags. */}
      {coach.tags && (
        <ul className="flex flex-wrap gap-1.5">
          {coach.tags.map((tag) => (
            <li
              key={tag}
              className={cn(
                "rounded-full bg-gold-soft px-2.5 py-0.5 font-semibold",
                compact ? "text-[10px]" : "text-[11px]",
              )}
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
      <Button
        to={ctaTo}
        variant="primary"
        size="sm"
        icon={<MdArrowForward aria-hidden="true" />}
        className={cn("w-full", compact ? "mt-0.5" : "mt-1")}
      >
        {ctaLabel}
      </Button>
    </article>
  );
}
