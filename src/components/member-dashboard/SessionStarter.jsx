// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import HighlightedText from '../ui/HighlightedText';
import StatusPill from '../member-shared/StatusPill';
import PanelCard from '../member-shared/PanelCard';
// Import the hooks, texts and constants.
import { useWorkoutTemplates } from '../../hooks/useWorkoutTemplates';
import { useSessionStarter } from '../../hooks/useSessionStarter';
import { formatWorkoutStart } from '../../utils/formatWorkoutStart';
import { dashboardText } from '../../data/member/dashboard';
import { MEMBER_ROUTES } from '../../constants/routes';

// Maximum number of exercise names listed on the card of a workout in progress.
const LISTED_EXERCISES = 4;

// Card that starts a workout, or shows the workout that is in progress with its sets and exercises.
export default function SessionStarter({ activeWorkout, onChanged }) {
  // Read the texts and icons of the card.
  const { eyebrow, title, highlight, statusIcon, statusLabel, activeLabel, emptyIcon: EmptyIcon, emptyTitle, emptyDescription, startIcon: StartIcon, startLabel, templatesLabel, startedPrefix, setsLabel, exercisesLabel, noExercisesHint, addIcon: AddIcon, addExerciseLabel, finishLabel, finishingLabel } = dashboardText.session;
  // Get the templates and the actions of the card.
  const { templates } = useWorkoutTemplates();
  const starter = useSessionStarter({ onChanged });
  // The start of the workout in progress, shown as a clock time instead of a running minute count.
  const startedText = formatWorkoutStart(activeWorkout?.startedAt);

  // Render the heading and the state that fits the workout.
  return (
    <Reveal from="right" distance={50} duration={0.7} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
            <h2 className="mt-0.5 text-lg font-extrabold leading-tight tracking-tight sm:text-xl">
              <HighlightedText text={`${title} ${highlight}`} highlight={highlight} />
            </h2>
          </div>
          <StatusPill tone="neutral" icon={statusIcon}>
            {activeWorkout ? activeLabel : statusLabel}
          </StatusPill>
        </div>

        {activeWorkout ? (
          /* Workout in progress with its progress and the two actions. */
          <div className="flex flex-1 flex-col items-center justify-center gap-1.5 rounded-2xl bg-alabaster p-4 text-center">
            <p className="text-sm font-extrabold">{activeWorkout.name}</p>
            <p className="text-[11px] font-semibold text-gold-deep">
              {startedText && `${startedPrefix} ${startedText} · `}
              {activeWorkout.totalExercises} {exercisesLabel} · {activeWorkout.totalSets} {setsLabel}
            </p>
            {activeWorkout.exercises.length > 0 ? (
              <ul className="flex flex-col gap-0.5 text-[11px] text-muted">
                {activeWorkout.exercises.slice(0, LISTED_EXERCISES).map((exercise) => (
                  <li key={exercise.id}>
                    {exercise.name} · {exercise.totalSets} {setsLabel}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="max-w-72 rounded-xl bg-white px-3 py-2 text-[11px] text-muted">{noExercisesHint}</p>
            )}
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5">
              <Button to={MEMBER_ROUTES.MACHINE_GUIDE} size="sm" icon={<AddIcon aria-hidden="true" />}>
                {addExerciseLabel}
              </Button>
              <Button type="button" variant="dark" size="sm" disabled={starter.busy} onClick={() => starter.finish(activeWorkout.id)}>
                {starter.finishing ? finishingLabel : finishLabel}
              </Button>
            </div>
          </div>
        ) : (
          /* Empty state with the start button. */
          <div className="flex flex-1 flex-col items-center justify-center gap-1.5 rounded-2xl bg-alabaster p-4 text-center">
            <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-white text-2xl text-gold-dark shadow-card">
              <EmptyIcon />
            </span>
            <p className="text-sm font-extrabold">{emptyTitle}</p>
            <p className="max-w-64 text-[11px] text-muted">{emptyDescription}</p>
            <Button type="button" size="sm" className="mt-1.5" disabled={starter.busy} onClick={starter.startBlank} icon={<StartIcon aria-hidden="true" />}>
              {startLabel}
            </Button>
          </div>
        )}

        {/* The message of a failed action. */}
        {starter.error && (
          <p role="alert" className="text-[11px] font-medium text-red-600">
            {starter.error}
          </p>
        )}

        {/* Quick launch templates, only while no workout is in progress. */}
        {!activeWorkout && templates.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
            <span>{templatesLabel}</span>
            {templates.map((template) => (
              <Button key={template.id} type="button" variant="soft" size="xs" disabled={starter.busy} onClick={() => starter.startFromTemplate(template)}>
                {template.name}
              </Button>
            ))}
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
