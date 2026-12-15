// Import shared pieces.
import { Link } from "react-router-dom";
import PanelCard from "../member-shared/PanelCard";
import ProgressMeter from "../member-shared/ProgressMeter";
// Import texts, helpers and constants.
import { myNutritionText } from "../../data/member/myNutrition";
import { formatPrice } from "../../utils/formatPrice";
import { MEMBER_ANCHORS } from "../../constants/routes";

// Share of a target that is reached, as a whole percentage; a target of zero or less gives 0.
function percentOf(consumed, target) {
  return target > 0 ? Math.round((consumed / target) * 100) : 0;
}

// Card with the five daily targets of the plan, the amount reached today and a link to the meal and water log.
export default function DailyTargetsCard({ plan, consumed }) {
  // Read the texts and icons of the card.
  const {
    title,
    subtitle,
    items,
    logLabel,
    logIcon: LogIcon,
  } = myNutritionText.targets;

  // Render the heading, one tile per target and the log link.
  return (
    <PanelCard
      as="section"
      aria-labelledby="daily-targets-title"
      className="@container flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h2
          id="daily-targets-title"
          className="text-sm font-extrabold sm:text-base"
        >
          {title}
        </h2>
        <span className="text-[11px] text-muted sm:text-xs">{subtitle}</span>
      </div>

      <ul className="grid grid-cols-2 gap-2 @md:grid-cols-3 @2xl:grid-cols-5">
        {items.map((item) => {
          const target = plan[item.targetKey];
          const reached = consumed[item.consumedKey];
          const percent = percentOf(reached, target);
          const Icon = item.icon;
          return (
            <li
              key={item.id}
              className="flex min-w-0 flex-col gap-1.5 rounded-xl bg-alabaster p-2.5 last:col-span-2 @md:last:col-span-1"
            >
              <p className="flex items-center gap-1.5 text-[11px] text-muted sm:text-xs">
                <Icon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-gold-dark"
                />
                <span className="truncate">{item.label}</span>
              </p>
              <p className="flex flex-wrap items-baseline gap-x-1 text-lg font-extrabold leading-tight sm:text-xl">
                {formatPrice(target)}
                <span className="text-[11px] font-semibold text-muted">
                  {item.unit}
                </span>
              </p>
              <ProgressMeter
                value={Math.min(100, percent)}
                label={item.label}
                className={percent > 100 ? "meter-alert" : undefined}
              />
              <p className="text-[10px] text-muted">
                {formatPrice(reached)} {item.unit} · {percent}%
              </p>
            </li>
          );
        })}
      </ul>

      <Link
        to={MEMBER_ANCHORS.LOG_MEAL}
        className="inline-flex w-fit items-center gap-1.5 text-xs font-extrabold text-gold-deep hover:underline focus-visible:underline sm:text-sm"
      >
        <LogIcon aria-hidden="true" className="size-5" />
        {logLabel}
      </Link>
    </PanelCard>
  );
}
