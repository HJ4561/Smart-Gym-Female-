// Import shared pieces.
import Reveal from "../ui/Reveal";
import PanelCard from "../member-shared/PanelCard";
// Import texts and helpers.
import { dashboardText } from "../../data/member/dashboard";
import { formatCalendarDate } from "../../utils/formatTimeRemaining";
import { cn } from "../../utils/cn";

// Pick the singular or the plural word of a unit for a count.
const pickWord = (count, words) => (count === 1 ? words.one : words.many);

// Card with the running plan on the dashboard: the time left, the start and expiry dates and a progress bar of the plan.
// It renders nothing when the backend sent no membership summary.
export default function MembershipCard({ membership }) {
  if (!membership) return null;

  // Read the texts and the icon of the card.
  const {
    ariaLabel,
    icon: Icon,
    eyebrow,
    fallbackPlanName,
    monthWords,
    dayWords,
    leftLabel,
    expiredLabel,
    endsTodayLabel,
    startedLabel,
    expiresLabel,
    progressCaption,
    progressLabel,
  } = dashboardText.membershipCard;
  const {
    planName,
    startDate,
    expiryDate,
    months,
    days,
    daysLeft,
    planTotalDays,
    percentUsed,
    expired,
  } = membership;

  // Build the number and unit pairs of the time left; the months are left out when there are none, the days are always shown.
  const timeParts = [];
  if (months > 0)
    timeParts.push({
      key: "months",
      value: months,
      unit: pickWord(months, monthWords),
    });
  timeParts.push({
    key: "days",
    value: days,
    unit: pickWord(days, dayWords),
  });
  // A plan that ends today has nothing left to count.
  const endsToday = !expired && daysLeft === 0;
  const dates = [
    { key: "start", label: startedLabel, value: formatCalendarDate(startDate) },
    {
      key: "expiry",
      label: expiresLabel,
      value: formatCalendarDate(expiryDate),
    },
  ];

  // Render the time left with the dates on the right and the progress bar below.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard
        as="section"
        aria-label={ariaLabel}
        className="flex flex-col gap-3 border-t-4 border-gold"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <p className="flex items-center gap-1 truncate text-[10px] font-bold uppercase tracking-wider text-gold-dark">
              <Icon aria-hidden="true" className="size-3.5 shrink-0" />
              {eyebrow} · {planName || fallbackPlanName}
            </p>
            {expired || endsToday ? (
              <p
                className={cn(
                  "mt-1 text-xl font-extrabold leading-none sm:text-2xl",
                  expired ? "text-red-700" : "text-amber-700",
                )}
              >
                {expired ? expiredLabel : endsTodayLabel}
              </p>
            ) : (
              <p className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                {timeParts.map(({ key, value, unit }) => (
                  <span key={key} className="flex items-baseline gap-1">
                    <span className="text-xl font-extrabold leading-none sm:text-2xl">
                      {value}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      {unit}
                    </span>
                  </span>
                ))}
                <span className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                  {leftLabel}
                </span>
              </p>
            )}
          </div>

          <dl className="flex gap-5 sm:gap-6 sm:text-right">
            {dates.map(({ key, label, value }) => (
              <div key={key} className="min-w-0">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
                  {label}
                </dt>
                <dd className="text-xs font-extrabold sm:text-sm">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* The bar is a native progress element so its width needs no inline style. */}
        <div className="flex flex-col gap-1">
          <progress
            value={percentUsed}
            max={100}
            aria-label={progressLabel(percentUsed)}
            className="h-1.5 w-full appearance-none overflow-hidden rounded-full bg-gold/25 [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-gold [&::-webkit-progress-bar]:bg-gold/25 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-gold"
          />
          {planTotalDays > 0 && (
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
              {progressCaption(daysLeft, planTotalDays)}
            </p>
          )}
        </div>
      </PanelCard>
    </Reveal>
  );
}
