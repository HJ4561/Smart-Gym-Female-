// Import React state.
import { useId, useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import ConfirmStep from '../admin-shared/ConfirmStep';
import PlanMemberHistory from './PlanMemberHistory';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { adminNutritionText } from '../../data/admin/nutrition';
import { adminSharedText } from '../../data/admin/adminShared';
import { PLAN_FIELD_KEYS, buildPlanDraft, parsePlanDraft } from '../../utils/buildAdminNutritionPlanModel';
import { humanizeCode } from '../../utils/humanizeCode';

// Editor panel of one nutrition plan: the targets and the notes, followed by the meals and the body scans of the member; saving marks the plan as reviewed and tells the member.
// The removal question and the history of the member are offered only when an "onDelete" handler is given and "showHistory" is not switched off, and the "mark as reviewed" label is offered only while "offerReviewed" is on, so the same editor serves an administrator and a nutritionist who only adjusts the plan.
export default function PlanEditor({ plan, busy, error, fieldErrors, deleteBusy = false, deleteError = '', onSubmit, onDelete, onCancel, showHistory = true, description, offerReviewed = true }) {
  // Read the texts of the editor.
  const { editor: text, deleteStep } = adminNutritionText;
  const { actions } = adminSharedText;
  // Id that ties the save button, which sits below the history, to the form.
  const formId = useId();
  // Text draft of the fields and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildPlanDraft(plan));
  const [localErrors, setLocalErrors] = useState({});
  // Whether the removal question is open inside the dialog.
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[PLAN_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };
  // An unreviewed plan that is left as it is can still be marked as reviewed; the button then says so.
  const unchanged = JSON.stringify(draft) === JSON.stringify(buildPlanDraft(plan));
  const submitLabel = offerReviewed && !plan.reviewedAt && unchanged ? text.markReviewed : text.save;

  // Check the draft; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parsePlanDraft(draft);
    if (result.error) {
      setLocalErrors(result.error);
      return;
    }
    setLocalErrors({});
    onSubmit({ values: result.values });
  };

  // Goal options of the select; the goal of the plan is kept even when it is not one of the standard goals.
  const goalOptions = [...text.goalOptions];
  if (plan.goal && !goalOptions.some((item) => item.value === plan.goal)) goalOptions.push({ value: plan.goal, label: plan.goalLabel });
  // Status options of the select; the status of the plan is kept even when it is not one of the standard statuses, such as a plan that waits for payment.
  const statusOptions = [...text.statusOptions];
  if (plan.status && !statusOptions.some((item) => item.value === plan.status)) statusOptions.push({ value: plan.status, label: humanizeCode(plan.status) });

  // Render the dialog with the fields and the buttons; the member is named in the title.
  return (
    <Modal title={plan.memberName || text.title} description={description ?? text.intro(plan)} onClose={onCancel} locked={busy}>
      {offerReviewed && <p className="text-[11px] text-muted">{text.hint}</p>}
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form id={formId} onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <AdminField id="plan-goal" rule="choice" label={text.fields.goal} error={errorOf('goal')}>
          <select value={draft.goal} onChange={change('goal')} disabled={busy} className={adminControlClass}>
            {!plan.goal && <option value="">{text.goalPlaceholder}</option>}
            {goalOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="plan-calories" rule={{ kind: 'integer', maxLength: 4, min: text.limits.minCalories, max: text.limits.maxCalories }} label={text.fields.calories} required error={errorOf('calories')}>
          <input type="text" inputMode="numeric" value={draft.calories} onChange={change('calories')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="plan-protein" rule={{ kind: 'decimal', maxLength: 6, decimals: 1, max: text.limits.maxGrams }} label={text.fields.protein} error={errorOf('protein')}>
          <input type="text" inputMode="decimal" value={draft.protein} onChange={change('protein')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="plan-carbs" rule={{ kind: 'decimal', maxLength: 6, decimals: 1, max: text.limits.maxGrams }} label={text.fields.carbs} error={errorOf('carbs')}>
          <input type="text" inputMode="decimal" value={draft.carbs} onChange={change('carbs')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="plan-fats" rule={{ kind: 'decimal', maxLength: 6, decimals: 1, max: text.limits.maxGrams }} label={text.fields.fats} error={errorOf('fats')}>
          <input type="text" inputMode="decimal" value={draft.fats} onChange={change('fats')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="plan-water" rule={{ kind: 'integer', maxLength: 5, max: text.limits.maxWater }} label={text.fields.water} error={errorOf('water')}>
          <input type="text" inputMode="numeric" value={draft.water} onChange={change('water')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="plan-cycle" rule={{ kind: 'integer', maxLength: 2, min: text.limits.minCycle, max: text.limits.maxCycle }} label={text.fields.cycle} error={errorOf('cycle')}>
          <input type="text" inputMode="numeric" value={draft.cycle} onChange={change('cycle')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="plan-status" rule="choice" label={text.fields.status} error={errorOf('status')}>
          <select value={draft.status} onChange={change('status')} disabled={busy} className={adminControlClass}>
            {statusOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="plan-notes" rule={{ kind: 'multiline', maxLength: text.limits.notes }} label={text.fields.notes} error={errorOf('notes')} className="sm:col-span-2 lg:col-span-3">
          <textarea rows={3} value={draft.notes} onChange={change('notes')} disabled={busy} className={adminTextareaClass} />
        </AdminField>
      </form>
      {showHistory && <PlanMemberHistory memberId={plan.memberId} targetCalories={plan.calories} />}
      {/* Removal question; nothing is sent before it is confirmed and a refusal is shown next to it. */}
      {onDelete && confirmingDelete && <ConfirmStep question={deleteStep.question(plan)} confirmLabel={deleteStep.confirm} busy={deleteBusy} error={deleteError} onConfirm={() => onDelete(plan)} onCancel={() => setConfirmingDelete(false)} />}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" form={formId} size="sm" disabled={busy}>
          {busy ? actions.saving : submitLabel}
        </Button>
        <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
          {actions.cancel}
        </Button>
        {onDelete && (
          <Button type="button" variant="light" size="sm" disabled={busy || deleteBusy || confirmingDelete} onClick={() => setConfirmingDelete(true)} className="ml-auto text-red-700 shadow-card hover:bg-red-50">
            {deleteStep.label}
          </Button>
        )}
      </div>
    </Modal>
  );
}
