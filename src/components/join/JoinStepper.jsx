// Import data and helpers.
import { joinSteps } from "../../data/join";
import { cn } from "../../utils/cn";
import { t as tr } from '../../i18n/translate';

// Progress indicator listing the four signup steps; finished steps are filled and the current step is highlighted.
export default function JoinStepper({ current }) {
  // Position of the current step, used to tell finished steps from upcoming ones.
  const currentIndex = joinSteps.findIndex((step) => step.id === current);

  // Render an ordered list so assistive technology announces the position of each step.
  return (
    <ol className="mx-auto mb-5 flex max-w-xl items-center justify-between gap-1" aria-label={tr("Signup progress")}>
      {joinSteps.map((step, index) => {
        const Icon = step.icon;
        const done = index < currentIndex;
        const active = index === currentIndex;
        return (
          <li
            key={step.id}
            aria-current={active ? "step" : undefined}
            className="flex min-w-0 flex-1 flex-col items-center gap-1"
          >
            <span
              className={cn(
                "grid size-8 place-items-center rounded-full text-sm transition-colors",
                active && "bg-gold text-charcoal shadow-gold",
                done && "bg-charcoal text-gold",
                !active && !done && "bg-gold-soft text-charcoal/60",
              )}
            >
              <Icon aria-hidden="true" />
            </span>
            <span className={cn("text-[10px] font-semibold sm:text-[11px]", active ? "text-charcoal" : "text-muted")}>
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
