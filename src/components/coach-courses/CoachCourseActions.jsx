// Import shared pieces.
import Button from '../ui/Button';
import ConfirmStep from '../admin-shared/ConfirmStep';
// Import texts.
import { coachCoursesText } from '../../data/coach/courses';

// Buttons of the course detail page, chosen by the status of the course.
// A draft offers Edit, Send for review and Delete (Delete is hidden once members are enrolled); a live course offers Edit; every other status shows only a short text.
// "step" is the open question ("submit", "delete" or null) and "error" is the refusal sentence shown inside it.
export default function CoachCourseActions({ course, canSubmit, step, busy, error, onEdit, onAskSubmit, onAskDelete, onDismiss, onSubmit, onDelete }) {
  // Read the texts of the actions.
  const { actions } = coachCoursesText;
  const { icons } = actions;
  const StatusIcon = icons.status;

  // A live course can be edited, and its changes wait for the approval of the gym; the fields that wait are listed under the text.
  if (course.status === 'published') {
    const waiting = course.pendingFields.join(', ').replace(/_/g, ' ');
    return (
      <section aria-label={actions.label} className="flex flex-col gap-2 rounded-2xl border-l-4 border-gold bg-gold-soft/50 px-3.5 py-2.5 shadow-card">
        <p className="flex items-center gap-2 text-xs font-semibold">
          <StatusIcon aria-hidden="true" className="size-4 shrink-0 text-gold-deep" />
          {actions.statusTexts.published}
        </p>
        {waiting && <p className="text-[11px] font-bold text-gold-deep">{actions.statusTexts.waiting(waiting)}</p>}
        <div>
          <Button type="button" size="sm" variant="soft" onClick={onEdit} icon={<icons.edit aria-hidden="true" className="size-4" />}>
            {actions.edit}
          </Button>
        </div>
      </section>
    );
  }

  // The other statuses cannot be changed here; a known status explains why, an unknown status shows nothing.
  if (course.status !== 'draft') {
    const statusText = actions.statusTexts[course.status];
    return statusText ? (
      <p className="flex items-center gap-2 rounded-2xl border-l-4 border-gold bg-gold-soft/50 px-3.5 py-2.5 text-xs font-semibold shadow-card">
        <StatusIcon aria-hidden="true" className="size-4 shrink-0 text-gold-deep" />
        {statusText}
      </p>
    ) : null;
  }

  // Render the buttons, the hint and the open question.
  return (
    <section aria-label={actions.label} className="flex flex-col gap-2 rounded-2xl bg-white p-3 shadow-card sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant="soft" onClick={onEdit} icon={<icons.edit aria-hidden="true" className="size-4" />}>
          {actions.edit}
        </Button>
        <Button type="button" size="sm" disabled={!canSubmit || Boolean(step)} onClick={onAskSubmit} icon={<icons.submit aria-hidden="true" className="size-4" />}>
          {actions.submit}
        </Button>
        {course.enrolled === 0 && (
          <Button type="button" size="sm" variant="light" className="bg-red-50 text-red-700 hover:bg-red-100 hover:shadow-none" disabled={Boolean(step)} onClick={onAskDelete} icon={<icons.delete aria-hidden="true" className="size-4" />}>
            {actions.delete}
          </Button>
        )}
      </div>
      {!canSubmit && <p className="text-[11px] text-muted">{actions.submitHint}</p>}
      {step === 'submit' && <ConfirmStep question={actions.submitStep.question} confirmLabel={actions.submitStep.confirm} cancelLabel={actions.submitStep.back} busy={busy} error={error} onConfirm={onSubmit} onCancel={onDismiss} />}
      {step === 'delete' && <ConfirmStep question={actions.deleteStep.question} confirmLabel={actions.deleteStep.confirm} cancelLabel={actions.deleteStep.back} busy={busy} error={error} onConfirm={onDelete} onCancel={onDismiss} />}
    </section>
  );
}
