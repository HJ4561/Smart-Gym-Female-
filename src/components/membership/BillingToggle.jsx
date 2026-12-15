// Import the class merging helper.
import { cn } from "../../utils/cn";
import { t as tr } from '../../i18n/translate';

// Compact segmented control used to switch the billing cycle (monthly, quarterly, yearly).
export default function BillingToggle({ cycles, value, onChange }) {
  // Render a radio group so assistive technology understands the single choice.
  return (
    <div
      role="radiogroup"
      aria-label={tr("Billing cycle")}
      className="inline-flex max-w-full rounded-full bg-white p-0.5 shadow-card"
    >
      {cycles.map((cycle) => {
        // Determine whether this option is currently selected.
        const active = value === cycle.id;
        return (
          <button
            key={cycle.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(cycle.id)}
            className={cn(
              "flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors sm:gap-1.5 sm:px-3.5 sm:text-xs",
              active
                ? "bg-gold text-charcoal"
                : "text-muted hover:text-charcoal",
            )}
          >
            {cycle.label}
            {/* Savings badge shown next to discounted cycles. */}
            {cycle.badge && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[9px] font-bold",
                  active ? "bg-charcoal/10" : "bg-gold-soft text-charcoal",
                )}
              >
                {cycle.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
