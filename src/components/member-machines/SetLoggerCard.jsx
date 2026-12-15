// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
// Import the hook and the texts.
import { useSetLogger } from '../../hooks/useSetLogger';
import { machineGuideText } from '../../data/member/machineGuide';

// Form that logs weight, repetitions and effort for the selected exercise, followed by the sets of the workout in progress.
export default function SetLoggerCard({ machine, workout, onLogged, onFinish, finishing, finishError }) {
  // Read the texts and icons of the card.
  const { eyebrow, setPrefix, title, emptyDescription, readyDescription, weightLabel, weightPlaceholder, repsLabel, repsPlaceholder, rpeLabel, rpeOptions, addLabel, savingLabel, addIcon: AddIcon, syncIcon: SyncIcon, syncNote, loggedTitle, rpePrefix, prLabel, prMessage, finishLabel, finishingLabel } = machineGuideText.logger;
  // Get the form instance, the submit handler and the sets of the workout.
  const { form, onSubmit, submitting, errorMessage, prMessageVisible, sets, nextSetNumber } = useSetLogger({ machine, workout, onLogged });
  const { register, formState } = form;
  const { errors } = formState;
  // The inputs stay locked until an exercise is selected.
  const locked = !machine;

  // Render the heading, the form, the banners, the sync note and the logged sets.
  return (
    <Reveal from="right" distance={50} duration={0.7} delay={0.1}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
            {setPrefix}
            {String(nextSetNumber).padStart(2, '0')}
          </span>
        </div>
        <div className="-mt-1.5">
          <h2 className="text-base font-extrabold sm:text-lg">{title}</h2>
          <p className="text-[11px] text-muted">{locked ? emptyDescription : `${readyDescription} ${machine.name}.`}</p>
        </div>

        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2.5">
          {/* The fieldset disables every control together while no exercise is selected. */}
          <fieldset disabled={locked} className="flex flex-col gap-2.5 disabled:opacity-60">
            <Input id="set-weight" label={weightLabel} rule={{ kind: 'decimal', decimals: 1, maxLength: 5, min: 0.1, max: 999.9 }} placeholder={weightPlaceholder} error={errors.weight?.message} {...register('weight')} />
            <Input id="set-reps" label={repsLabel} rule={{ kind: 'integer', maxLength: 2, min: 1, max: 50 }} placeholder={repsPlaceholder} error={errors.reps?.message} {...register('reps')} />
            <Select id="set-rpe" label={rpeLabel} options={rpeOptions} error={errors.rpe?.message} {...register('rpe')} />
            <Button type="submit" variant="soft" size="sm" disabled={submitting} icon={<AddIcon aria-hidden="true" />} className="w-full border border-dashed border-gold bg-cream">
              {submitting ? savingLabel : addLabel}
            </Button>
          </fieldset>
        </form>

        {/* Banner for a new personal record and the message of a failed save. */}
        {prMessageVisible && <FormAlert status="success" message={prMessage} />}
        {errorMessage && <FormAlert status="error" message={errorMessage} />}

        <p className="flex items-start gap-1.5 rounded-xl bg-alabaster p-2.5 text-[10px] leading-snug text-muted">
          <SyncIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-gold-dark" />
          {syncNote}
        </p>

        {/* Sets of the workout in progress, newest last. */}
        {sets.length > 0 && (
          <div aria-live="polite">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{loggedTitle}</p>
            <ul className="mt-1.5 flex max-h-56 flex-col gap-1 overflow-y-auto">
              {sets.map((set) => (
                <li key={set.key} className="flex items-center justify-between gap-2 rounded-lg bg-cream/70 px-2.5 py-1.5 text-[11px]">
                  <span className="min-w-0 truncate font-semibold">
                    #{String(set.setNumber).padStart(2, '0')} {set.exerciseName}
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5 text-muted">
                    {set.weightKg} kg × {set.reps}
                    {set.rpe !== null && (
                      <StatusPill tone="neutral">
                        {rpePrefix} {set.rpe}
                      </StatusPill>
                    )}
                    {set.isPr && <StatusPill tone="dark">{prLabel}</StatusPill>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* The workout can be finished as long as one is in progress. */}
        {workout && (
          <div className="flex flex-col gap-1.5">
            <Button type="button" variant="dark" size="sm" onClick={onFinish} disabled={finishing} className="w-full">
              {finishing ? finishingLabel : finishLabel}
            </Button>
            {finishError && <FormAlert status="error" message={finishError} />}
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
