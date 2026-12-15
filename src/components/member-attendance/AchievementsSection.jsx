// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
import ProgressMeter from '../member-shared/ProgressMeter';
import StatusPill from '../member-shared/StatusPill';
// Import the hook, the texts and the class merging helper.
import { useMilestoneClaim } from '../../hooks/useMilestoneClaim';
import { attendanceText } from '../../data/member/attendance';
import { cn } from '../../utils/cn';

// Reward code shown in a monospace box.
function RewardCode({ code }) {
  // Read the label of the box.
  const { codePrefix } = attendanceText.achievements;
  return (
    <p className="rounded-lg bg-white px-2.5 py-1.5 text-[11px]">
      <span className="text-muted">{codePrefix}: </span>
      <code className="font-mono font-bold">{code}</code>
    </p>
  );
}

// One milestone: claimed (gold), ready to claim, in progress (with a bar) or locked (faded).
function MilestoneCard({ milestone, claiming, claimError, claimedCode, onClaim }) {
  // Read the texts and icons of the milestones.
  const { claimedIcon: ClaimedIcon, claimedLabel, claimableLabel, progressLabel, lockedLabel, daysSuffix, claimLabel, claimingLabel, icons, defaultIcon } = attendanceText.achievements;
  // An icon name that the page does not know uses the default icon.
  const Icon = Object.hasOwn(icons, milestone.iconName) ? icons[milestone.iconName] : defaultIcon;
  const locked = !milestone.claimed && !milestone.claimable && milestone.currentDays === 0;
  const highlighted = milestone.claimed || milestone.claimable;
  // The reward code comes from the backend for a claimed milestone, or from the answer of the claim that just ran.
  const code = (milestone.claimed ? milestone.rewardCode : '') || claimedCode;
  // The progress bar is shown while the target is not reached.
  const showProgress = !highlighted && milestone.targetDays > 0;

  // Render the card with the look of its state.
  return (
    <article className={cn('flex h-full flex-col gap-2 rounded-2xl p-3.5', highlighted ? 'bg-gold-soft/60 shadow-card' : locked ? 'bg-alabaster/60 opacity-70' : 'bg-alabaster')}>
      <div className="flex items-start justify-between gap-2">
        <span aria-hidden="true" className={cn('grid size-9 place-items-center rounded-xl text-lg', highlighted ? 'bg-gold text-charcoal' : 'bg-white text-gold-dark')}>
          <Icon />
        </span>
        {milestone.claimed && (
          <StatusPill tone="dark" icon={ClaimedIcon}>
            {claimedLabel}
          </StatusPill>
        )}
        {!milestone.claimed && milestone.claimable && <StatusPill tone="neutral">{claimableLabel}</StatusPill>}
        {!milestone.claimed && !milestone.claimable && <StatusPill tone="neutral">{locked ? lockedLabel : progressLabel}</StatusPill>}
      </div>
      <div>
        {milestone.tier && <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{milestone.tier}</p>}
        <h3 className="text-sm font-extrabold">{milestone.title}</h3>
        <p className="text-[11px] text-muted">{milestone.description}</p>
      </div>
      {showProgress && (
        <div className="mt-auto flex flex-col gap-1">
          <ProgressMeter value={milestone.percent} label={milestone.title} />
          <p className="text-[10px] text-muted">
            {milestone.currentDays} of {milestone.targetDays} {daysSuffix} ({milestone.percent}%)
          </p>
        </div>
      )}
      {milestone.rewardValue && <p className="text-[10px] font-bold uppercase tracking-wider text-gold-deep">{milestone.rewardValue}</p>}
      {code && <RewardCode code={code} />}
      {milestone.claimable && claimedCode === undefined && (
        <Button type="button" size="xs" disabled={claiming} onClick={() => onClaim(milestone.id)} className="self-start">
          {claiming ? claimingLabel : claimLabel}
        </Button>
      )}
      {claimError && (
        <p role="alert" className="text-[11px] font-medium text-red-600">
          {claimError}
        </p>
      )}
    </article>
  );
}

// Card with the training milestones of the member; the claim buttons reload the page data through onClaimed.
export default function AchievementsSection({ milestones, onClaimed }) {
  // Read the texts of the section.
  const { eyebrow, title, emptyMessage } = attendanceText.achievements;
  // Get the claim state of every milestone.
  const { claim, claimingId, errors, codes } = useMilestoneClaim({ onClaimed });

  // Render the heading and the milestones.
  return (
    <Reveal from="up" distance={40} duration={0.7}>
      <PanelCard className="flex flex-col gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
          <h2 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h2>
        </div>
        {milestones.length === 0 ? (
          <p className="p-3 text-center text-[11px] text-muted sm:text-xs">{emptyMessage}</p>
        ) : (
          <ul className="grid gap-2.5 md:grid-cols-3">
            {milestones.map((milestone) => (
              <li key={milestone.id}>
                <MilestoneCard milestone={milestone} claiming={claimingId === milestone.id} claimError={errors[milestone.id]} claimedCode={codes[milestone.id]} onClaim={claim} />
              </li>
            ))}
          </ul>
        )}
      </PanelCard>
    </Reveal>
  );
}
