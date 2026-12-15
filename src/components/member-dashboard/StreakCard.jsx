// Import the class merging helper and the texts.
import { cn } from '../../utils/cn';
import { dashboardText } from '../../data/member/dashboard';

// Compact card with the streak counter and a segmented progress strip toward the streak goal.
export default function StreakCard({ streak }) {
  // Read the icon and texts of the card.
  const { icon: Icon, unit, caption, targetPrefix, targetSuffix } = dashboardText.streak;

  // Render the icon, the counter, the segments and the goal line.
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-2xl bg-alabaster p-3 sm:min-w-56">
      <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-gold/25 text-xl text-gold-dark">
        <Icon />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="flex items-baseline gap-1.5">
          <span className="text-base font-extrabold leading-none">
            {streak.days} {unit}
          </span>
          <span className="text-[11px] text-muted">{caption}</span>
        </p>
        {/* Segments are filled from the left, one for every day that is already part of the streak. */}
        <div role="img" aria-label={`${streak.progressPercent}% of the streak goal`} className="flex items-center gap-1">
          {Array.from({ length: streak.totalSegments }, (_, index) => (
            <span key={index} className={cn('h-1.5 w-5 rounded-full', index < streak.filledSegments ? 'bg-gold' : 'bg-gold/30')} />
          ))}
        </div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
          {targetPrefix} {streak.targetDays}d · {streak.progressPercent}% {targetSuffix}
        </p>
      </div>
    </div>
  );
}
