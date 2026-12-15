// Import shared pieces.
import Reveal from '../ui/Reveal';
import SmartImage from '../ui/SmartImage';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
// Import the texts.
import { machineGuideText } from '../../data/member/machineGuide';
import { t as tr } from '../../i18n/translate';

// Panel that shows the selected exercise with its technique cues, or an invitation to select one.
export default function ExercisePlayer({ machine }) {
  // Read the texts and icons of the panel.
  const { icon: HeaderIcon, title, description, placeholderIcon: PlayIcon, placeholderTitle, placeholderDetails, cuesTitle, selectedDescription, noCues, videoLabel, phasesEyebrow, phasesTitle } = machineGuideText.player;

  // Render the header and the exercise area.
  return (
    <Reveal from="left" distance={50} duration={0.7}>
      <PanelCard id="exercise-player" className="flex scroll-mt-20 flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-start gap-2.5">
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-cream text-lg text-gold-dark">
              <HeaderIcon />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold sm:text-base">{machine ? machine.name : title}</h2>
              <p className="text-[11px] text-muted">{machine ? selectedDescription : description}</p>
            </div>
          </div>
          {/* The category of the selected exercise. */}
          {machine?.categoryLabel && (
            <StatusPill tone="neutral" className="hidden sm:inline-flex">
              {machine.categoryLabel}
            </StatusPill>
          )}
        </div>

        {machine ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {/* Image tile of the selected exercise; with a tutorial the whole tile is a large play link that opens it. */}
            <div className="flex flex-col gap-2">
              <div className="relative aspect-video overflow-hidden rounded-2xl bg-alabaster sm:aspect-auto sm:min-h-40 sm:flex-1">
                <SmartImage src={machine.image} alt={tr(`${machine.name} machine`)} />
                {machine.videoUrl && (
                  <a href={machine.videoUrl} target="_blank" rel="noopener noreferrer" className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-charcoal/35 text-white transition-colors hover:bg-charcoal/50">
                    <PlayIcon aria-hidden="true" className="size-10 drop-shadow" />
                    <span className="text-[11px] font-extrabold uppercase tracking-wide">{videoLabel}</span>
                  </a>
                )}
              </div>
            </div>
            {/* Description and technique cues as a numbered list. */}
            <div>
              {machine.description && <p className="mb-2 text-[11px] leading-relaxed text-muted sm:text-xs">{machine.description}</p>}
              <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{cuesTitle}</p>
              {machine.cues.length > 0 ? (
                <ol className="mt-1.5 flex flex-col gap-1.5">
                  {machine.cues.map((cue, index) => (
                    <li key={`${index}-${cue}`} className="flex items-start gap-2 text-[11px] leading-relaxed sm:text-xs">
                      <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-gold text-[9px] font-bold text-charcoal">{index + 1}</span>
                      {cue}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-1.5 text-[11px] leading-relaxed text-muted sm:text-xs">{noCues}</p>
              )}
            </div>
            {/* Numbered technique phases of the movement; the block appears only when the backend sends phases. */}
            {machine.phases.length > 0 && (
              <section aria-label={phasesTitle} className="flex flex-col gap-1.5 sm:col-span-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{phasesEyebrow}</p>
                <h3 className="text-sm font-extrabold">{phasesTitle}</h3>
                <ol className="grid grid-cols-1 gap-1.5 min-[480px]:grid-cols-2 xl:grid-cols-3">
                  {machine.phases.map((phase, index) => (
                    <li key={`${index}-${phase.title}-${phase.detail}`} className="flex min-w-0 items-start gap-2 rounded-xl bg-alabaster p-2.5 text-[11px] leading-relaxed">
                      <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-gold text-[9px] font-bold text-charcoal">{index + 1}</span>
                      <span className="min-w-0">
                        {phase.title && <span className="block font-extrabold">{phase.title}</span>}
                        {phase.detail && <span className="block text-muted">{phase.detail}</span>}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        ) : (
          /* Dashed placeholder shown until an exercise is selected. */
          <div className="flex min-h-40 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-gold/40 bg-cream/60 p-4 text-center">
            <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-gold-soft text-2xl text-gold-dark">
              <PlayIcon />
            </span>
            <p className="text-sm font-extrabold">{placeholderTitle}</p>
            <p className="max-w-xs text-[10px] text-muted sm:text-[11px]">{placeholderDetails}</p>
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
