// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import ConfirmStep from '../admin-shared/ConfirmStep';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
// Import texts and helpers.
import { adminPlansText } from '../../data/admin/plans';
import { parseNewPlanDraft, parsePlanDraft } from '../../utils/planDraft';
import { cn } from '../../utils/cn';

// Form that edits an existing plan or, without a plan, creates a new one; it checks the input and hands the cleaned values over.
export default function PlanForm({ plan, saving, fieldErrors, deleteError = '', onSubmit, onDelete, onCancel }) {
  // Read the texts of the form.
  const { form, videoAccess } = adminPlansText;
  const creating = !plan;
  // Values typed in the form, starting from the plan; the features are one text with a line per feature.
  const [draft, setDraft] = useState(() => ({
    code: '',
    displayName: plan?.name ?? '',
    description: plan?.description ?? '',
    monthly: plan ? String(plan.monthly) : '',
    yearly: plan ? String(plan.yearly) : '',
    sessionLimit: plan?.sessionLimitMinutes ? String(plan.sessionLimitMinutes) : '',
    videoAccess: plan?.videoAccess ?? videoAccess.defaultValue,
    features: plan ? plan.features.join('\n') : '',
    visible: true,
  }));
  // The first failed local check.
  const [problem, setProblem] = useState(null);
  // True while the question about deleting the plan is open.
  const [askingDelete, setAskingDelete] = useState(false);

  // Change one field and clear the local message.
  const change = (field) => (event) => {
    setProblem(null);
    setDraft((current) => ({ ...current, [field]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }));
  };
  // The message of a field: the local check first and then the answer of the backend.
  const errorOf = (field) => (problem?.field === field ? problem.error : fieldErrors[field]);

  // Check the input and hand the values over when they are valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const parsed = creating ? parseNewPlanDraft(draft) : parsePlanDraft(draft);
    if (parsed.error) {
      setProblem(parsed);
      return;
    }
    onSubmit(parsed);
  };

  // Identifier prefix that keeps the field ids unique between the cards.
  const key = plan ? `plan-${plan.id}` : 'plan-new';
  const { cancelIcon: CancelIcon, deleteIcon: DeleteIcon } = form;

  // Render the fields and the buttons.
  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5">
      {creating && <Input id={`${key}-code`} rule={{ kind: 'code', maxLength: 40 }} label={form.codeLabel} value={draft.code} onChange={change('code')} error={errorOf('code')} disabled={saving} autoComplete="off" />}
      <Input id={`${key}-name`} rule={{ kind: 'title', maxLength: 60 }} label={form.displayNameLabel} value={draft.displayName} onChange={change('displayName')} error={errorOf('displayName')} disabled={saving} />
      <Textarea id={`${key}-description`} required={false} rule={{ kind: 'multiline', maxLength: 300 }} label={form.descriptionLabel} value={draft.description} onChange={change('description')} error={errorOf('description')} disabled={saving} />
      <div className="grid grid-cols-2 gap-2.5">
        <Input id={`${key}-monthly`} label={form.monthlyLabel} rule={{ kind: 'money', maxLength: 9 }} value={draft.monthly} onChange={change('monthly')} error={errorOf('monthly')} disabled={saving} />
        <Input id={`${key}-yearly`} label={form.yearlyLabel} rule={{ kind: 'money', maxLength: 9 }} value={draft.yearly} onChange={change('yearly')} error={errorOf('yearly')} disabled={saving} />
      </div>
      <Input id={`${key}-limit`} label={form.sessionLimitLabel} required={false} rule={{ kind: 'integer', maxLength: 5, min: 1 }} value={draft.sessionLimit} onChange={change('sessionLimit')} error={errorOf('sessionLimit')} disabled={saving} />
      <fieldset disabled={saving} className="flex min-w-0 flex-col gap-1.5">
        <legend className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gold-dark">{videoAccess.label}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {videoAccess.options.map((option) => {
            const selected = draft.videoAccess === option.value;
            return (
              <label key={option.value} className={cn('flex cursor-pointer flex-col gap-0.5 rounded-lg border p-2.5 transition-colors focus-within:ring-2 focus-within:ring-gold/40', selected ? 'border-gold bg-gold-soft/60' : 'border-charcoal/15 bg-white hover:border-gold/60', saving && 'cursor-not-allowed opacity-60')}>
                <input type="radio" name={`${key}-video-access`} value={option.value} checked={selected} onChange={change('videoAccess')} className="sr-only" />
                <span className="text-xs font-bold leading-snug">{option.label}</span>
                <span className="text-[10.5px] leading-snug text-muted">{option.description}</span>
              </label>
            );
          })}
        </div>
        {errorOf('videoAccess') && (
          <p role="alert" className="text-[11px] font-medium text-red-600">
            {errorOf('videoAccess')}
          </p>
        )}
      </fieldset>
      <Textarea id={`${key}-features`} required={false} rule={{ kind: 'multiline', maxLength: 1000 }} label={form.featuresLabel} rows={5} value={draft.features} onChange={change('features')} error={errorOf('features')} disabled={saving} />
      {creating && (
        <label className="flex w-fit cursor-pointer items-center gap-1.5 text-[11px] font-semibold">
          <input type="checkbox" checked={draft.visible} onChange={change('visible')} disabled={saving} className="size-3.5 accent-gold" />
          {form.visibleLabel}
        </label>
      )}
      <p className="text-[11px] text-muted">{form.note}</p>
      {askingDelete && <ConfirmStep question={form.deleteQuestion} confirmLabel={form.deleteConfirmLabel} cancelLabel={form.deleteKeepLabel} busy={saving} error={deleteError} onConfirm={onDelete} onCancel={() => setAskingDelete(false)} />}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm" disabled={saving}>
          {saving ? form.savingLabel : creating ? form.createLabel : form.saveLabel}
        </Button>
        <Button type="button" variant="light" size="sm" disabled={saving} onClick={onCancel} icon={<CancelIcon aria-hidden="true" className="size-4" />}>
          {form.cancelLabel}
        </Button>
        {!creating && onDelete && (
          <Button type="button" variant="light" size="sm" disabled={saving || askingDelete} onClick={() => setAskingDelete(true)} icon={<DeleteIcon aria-hidden="true" className="size-4" />} className="ml-auto text-red-700 hover:bg-red-50">
            {form.deleteLabel}
          </Button>
        )}
      </div>
    </form>
  );
}
