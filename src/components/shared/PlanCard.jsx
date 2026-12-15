// Import icons.
import {
  MdCheckCircle,
  MdCancel,
  MdArrowForward,
  MdStar,
} from "react-icons/md";
// Import shared pieces.
import Button from "../ui/Button";
// Import helpers.
import { formatPrice } from "../../utils/formatPrice";
import { cn } from "../../utils/cn";

// Pricing card used on the home and membership pages; the highlighted card is filled with gold.
export default function PlanCard({
  plan,
  highlighted = false,
  compact = false,
}) {
  // Render the badge, price block, feature list and call to action.
  return (
    <article
      className={cn(
        "relative flex flex-col transition-all",
        // The compact variant uses smaller padding, spacing and corner radius.
        compact ? "gap-2.5 rounded-2xl p-4" : "gap-3 rounded-3xl p-5",
        highlighted
          ? cn(
              "bg-gold shadow-hero",
              compact ? "md:-translate-y-1.5" : "md:-translate-y-2",
            )
          : "bg-white shadow-card hover:shadow-card-hover",
      )}
    >
      {/* Ribbon shown on the featured plan. */}
      {plan.badge && (
        <span
          className={cn(
            "absolute left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-charcoal px-3 text-[10px] font-bold uppercase tracking-wide text-gold",
            compact ? "-top-2.5 py-0.5" : "-top-3 py-1",
          )}
        >
          <MdStar aria-hidden="true" className="size-3" />
          {plan.badge}
        </span>
      )}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3
            className={cn("font-extrabold", compact ? "text-base" : "text-lg")}
          >
            {plan.name}
          </h3>
          <p
            className={cn(
              "mt-0.5 text-xs",
              highlighted ? "text-charcoal/80" : "text-muted",
            )}
          >
            {plan.description}
          </p>
        </div>
        {/* Small tier label such as Flexible or Best Value. */}
        {plan.tier && (
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
              highlighted ? "bg-charcoal/10" : "bg-gold-soft",
            )}
          >
            {plan.tier}
          </span>
        )}
      </div>

      {/* Price block. */}
      <div>
        <p className="flex flex-wrap items-baseline gap-x-1">
          <span className="text-xs font-bold">{plan.currency ?? "PKR"}</span>
          <span
            className={cn(
              "font-extrabold leading-none",
              compact ? "text-2xl" : "text-3xl",
            )}
          >
            {formatPrice(plan.price)}
          </span>
          <span
            className={cn(
              "text-xs",
              highlighted ? "text-charcoal/80" : "text-muted",
            )}
          >
            {plan.period}
          </span>
        </p>
        {plan.saving && (
          <p className="mt-1 text-[11px] font-bold">{plan.saving}</p>
        )}
      </div>

      {/* Included and excluded features. */}
      <ul
        className={cn(
          "flex flex-1 flex-col",
          compact ? "gap-1 text-[11px]" : "gap-1.5 text-xs",
        )}
      >
        {plan.features.map((feature) => (
          <li
            key={feature.text}
            className={cn(
              "flex items-start gap-1.5",
              feature.included === false && "opacity-60",
            )}
          >
            {feature.included === false ? (
              <MdCancel
                aria-hidden="true"
                className={cn(
                  "mt-0.5 shrink-0",
                  compact ? "size-3" : "size-3.5",
                )}
              />
            ) : (
              <MdCheckCircle
                aria-hidden="true"
                className={cn(
                  "mt-0.5 shrink-0",
                  compact ? "size-3" : "size-3.5",
                  highlighted ? "text-charcoal" : "text-gold",
                )}
              />
            )}
            {feature.text}
          </li>
        ))}
      </ul>

      <Button
        to={plan.ctaTo}
        data-mascot={highlighted ? "plan-pick" : "plan-cta"}
        variant="dark"
        size={compact ? "sm" : "md"}
        icon={<MdArrowForward aria-hidden="true" />}
        className="w-full"
      >
        {plan.ctaLabel}
      </Button>
    </article>
  );
}
