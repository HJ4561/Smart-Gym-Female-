// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import PlanMemberField from './PlanMemberField';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { adminNutritionText } from '../../data/admin/nutrition';
import { adminSharedText } from '../../data/admin/adminShared';
import { PLAN_FIELD_KEYS, buildPlanCreateDraft, parsePlanCreateDraft } from '../../utils/buildAdminNutritionPlanModel';

// Dialog that creates a plan for a member: the member and the nutritionist are chosen, every target is optional.
// "nutritionists" lists the nutritionists of the select; the checks run before any request is sent.
export default function PlanCreateForm({ nutritionists, busy, error, fieldErrors, onSubmit, onCancel }) {
  // Read the texts of the form.
  const { create: text, editor } = adminNutritionText;
  const { actions } = adminSharedText;
  // Text draft of the fields, the chosen member and the messages of the local checks.
  const [draft, setDraft] = useState(buildPlanCreateDraft);
  const [member, setMember] = useState(null);
  const [localErrors, setLocalErrors] = useState({});
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[PLAN_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };
  // Choose or clear the member.
  const chooseMember = (chosen) => {
    setLocalErrors((current) => ({ ...current, member: '' }));
    setMember(chosen);
    setDraft((current) => ({ ...current, memberId: chosen ? chosen.id : null }));
  };

  // Check the draft; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parsePlanCreateDraft(draft);
    if (result.error) {
      setLocalErrors(result.error);
      return;
    }
    setLocalErrors({});
    onSubmit({ values: result.values });
  };

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={text.title} description={text.description} onClose={onCancel} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <PlanMemberField member={member} onChange={chooseMember} disabled={busy} error={errorOf('member')} />
        <AdminField id="new-plan-nutritionist" rule="choice" label={text.fields.nutritionist} required error={errorOf('nutritionist')}>
          <select value={draft.nutritionistId} onChange={change('nutritionistId')} disabled={busy} className={adminControlClass}>
            <option value="">{text.nutritionistPlaceholder}</option>
            {nutritionists.map((item) => (
              <option key={item.id} value={item.id}>
                {item.fullName}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="new-plan-name" rule={{ kind: 'title', maxLength: text.limits.name }} label={text.fields.name} error={errorOf('name')}>
          <input type="text" value={draft.name} onChange={change('name')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="new-plan-goal" rule="choice" label={text.fields.goal} error={errorOf('goal')}>
          <select value={draft.goal} onChange={change('goal')} disabled={busy} className={adminControlClass}>
            <option value="">{text.goalPlaceholder}</option>
            {editor.goalOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="new-plan-calories" rule={{ kind: 'integer', maxLength: 4, min: editor.limits.minCalories, max: editor.limits.maxCalories }} label={text.fields.calories} error={errorOf('calories')}>
          <input type="text" inputMode="numeric" value={draft.calories} onChange={change('calories')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="new-plan-protein" rule={{ kind: 'decimal', maxLength: 6, decimals: 1, max: editor.limits.maxGrams }} label={text.fields.protein} error={errorOf('protein')}>
          <input type="text" inputMode="decimal" value={draft.protein} onChange={change('protein')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="new-plan-carbs" rule={{ kind: 'decimal', maxLength: 6, decimals: 1, max: editor.limits.maxGrams }} label={text.fields.carbs} error={errorOf('carbs')}>
          <input type="text" inputMode="decimal" value={draft.carbs} onChange={change('carbs')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="new-plan-fats" rule={{ kind: 'decimal', maxLength: 6, decimals: 1, max: editor.limits.maxGrams }} label={text.fields.fats} error={errorOf('fats')}>
          <input type="text" inputMode="decimal" value={draft.fats} onChange={change('fats')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="new-plan-water" rule={{ kind: 'integer', maxLength: 5, max: editor.limits.maxWater }} label={text.fields.water} error={errorOf('water')}>
          <input type="text" inputMode="numeric" value={draft.water} onChange={change('water')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="new-plan-cycle" rule={{ kind: 'integer', maxLength: 2, min: editor.limits.minCycle, max: editor.limits.maxCycle }} label={text.fields.cycle} error={errorOf('cycle')}>
          <input type="text" inputMode="numeric" value={draft.cycle} onChange={change('cycle')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="new-plan-notes" rule={{ kind: 'multiline', maxLength: editor.limits.notes }} label={text.fields.notes} error={errorOf('notes')} className="sm:col-span-2 lg:col-span-3">
          <textarea rows={3} value={draft.notes} onChange={change('notes')} disabled={busy} className={adminTextareaClass} />
        </AdminField>
        <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
          <Button type="submit" size="sm" disabled={busy}>
            {busy ? actions.saving : text.submit}
          </Button>
          <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
            {actions.cancel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
