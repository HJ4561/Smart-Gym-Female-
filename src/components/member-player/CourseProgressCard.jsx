// Import shared pieces.
import Reveal from "../ui/Reveal";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
import ProgressRing from "../member-shared/ProgressRing";
// Import the texts.
import { playerText } from "../../data/member/player";

// Card with the completion ring, the number of finished lessons, the estimated time left, the week in the player and the status of the enrollment.
export default function CourseProgressCard({
  levelLabel,
  percent,
  completedCount,
  total,
  weeksRemaining,
  status,
  week,
  totalWeeks,
}) {
  // Read the texts and the icon of the card.
  const {
    icon: Icon,
    title,
    completedLabel,
    finishedSuffix,
    remainingPrefix,
    remainingSuffix,
    finishedText,
    statusLabels,
    ringLabel,
    weekOf,
  } = playerText.progress;
  // The status pill is shown only for a status that has a label.
  const statusLabel = statusLabels[status];

  // Render the heading, the ring and the numbers.
  return (
    <Reveal from="right" distance={50} duration={0.7}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-extrabold sm:text-base">
            <Icon aria-hidden="true" className="size-5 text-gold" />
            {title}
          </h2>
          {levelLabel && <StatusPill tone="neutral">{levelLabel}</StatusPill>}
        </div>
        <div className="flex items-center gap-4">
          <ProgressRing
            progress={percent / 100}
            label={`${ringLabel}: ${percent}%`}
            className="size-24 shrink-0"
          >
            <p className="text-xl font-extrabold leading-none">{percent}%</p>
            <p className="text-[8px] font-bold uppercase tracking-wider text-muted">
              {completedLabel}
            </p>
          </ProgressRing>
          <div className="min-w-0">
            <p className="text-xs">
              <span className="text-xl font-extrabold">{completedCount}</span>{" "}
              of {total} {finishedSuffix}
            </p>
            <p className="mt-1 text-[11px] leading-snug text-muted">
              {percent >= 100
                ? finishedText
                : `${remainingPrefix} ${weeksRemaining} ${weeksRemaining === 1 ? "week" : "weeks"} ${remainingSuffix}`}
            </p>
          </div>
        </div>
        {/* Footer: the week in the player out of the weeks of the course, and the status of the enrollment. */}
        {(totalWeeks > 0 || statusLabel) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-charcoal/10 pt-2.5">
            {totalWeeks > 0 && (
              <p className="text-[11px] font-bold">
                {weekOf(Math.min(week, totalWeeks), totalWeeks)}
              </p>
            )}
            {statusLabel && (
              <StatusPill
                tone={status === "completed" ? "success" : "neutral"}
                className="ml-auto w-fit normal-case tracking-normal"
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-emerald-500"
                />
                {statusLabel}
              </StatusPill>
            )}
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
