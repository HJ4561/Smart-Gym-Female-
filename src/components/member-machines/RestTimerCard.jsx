// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
import ProgressRing from '../member-shared/ProgressRing';
// Import the hook, texts and helpers.
import { machineGuideText } from '../../data/member/machineGuide';
import { formatTimerClock } from '../../utils/formatClock';
import { t as tr } from '../../i18n/translate';

// Rest timer with a progress ring, start and pause, reset and three quick extensions.
// The timer state belongs to the page, so logging a set can start the rest.
export default function RestTimerCard({ timer }) {
  // Read the texts and icons of the card.
  const { eyebrow, badge, title, pausedLabel, runningLabel, doneLabel, description, startLabel, pauseLabel, startIcon: StartIcon, pauseIcon: PauseIcon, resetIcon: ResetIcon, resetLabel, presets } = machineGuideText.timer;
  // Pick the word that describes the state of the timer.
  const state = timer.finished ? doneLabel : timer.running ? runningLabel : pausedLabel;

  // Render the heading, the ring and the controls.
  return (
    <Reveal from="right" distance={50} duration={0.7}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
          <StatusPill tone="neutral">{badge}</StatusPill>
        </div>
        <h2 className="-mt-1.5 text-base font-extrabold sm:text-lg">{title}</h2>

        {/* Progress ring with the remaining time in the middle. */}
        <ProgressRing progress={timer.progress} label={tr("Rest time progress")} smooth className="mx-auto">
          <p role="timer" aria-label={tr("Rest time remaining")} className="text-2xl font-extrabold leading-none">
            {formatTimerClock(timer.remaining)}
          </p>
          <StatusPill tone="neutral" className="text-[9px]">
            {state}
          </StatusPill>
        </ProgressRing>

        <p className="text-center text-[11px] text-muted">{description}</p>

        {/* Start or pause, and reset. */}
        <div className="flex gap-2">
          <Button type="button" onClick={timer.running ? timer.pause : timer.start} icon={timer.running ? <PauseIcon aria-hidden="true" /> : <StartIcon aria-hidden="true" />} className="flex-1">
            {timer.running ? pauseLabel : startLabel}
          </Button>
          <Button type="button" variant="soft" onClick={timer.reset} aria-label={resetLabel} className="px-3">
            <ResetIcon aria-hidden="true" />
          </Button>
        </div>

        {/* Quick extensions. */}
        <div className="grid grid-cols-3 gap-1.5 border-t border-gold-soft/70 pt-3">
          {presets.map((seconds) => (
            <Button key={seconds} type="button" variant="dark" size="xs" onClick={() => timer.extend(seconds)}>
              +{seconds}s
            </Button>
          ))}
        </div>
      </PanelCard>
    </Reveal>
  );
}
