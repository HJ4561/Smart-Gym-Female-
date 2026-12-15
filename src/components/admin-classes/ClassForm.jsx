// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
import ConfirmStep from '../admin-shared/ConfirmStep';
import { RosterContent } from './ClassRoster';
// Import texts and helpers.
import { adminClassesText } from '../../data/admin/classes';
import { adminSharedText } from '../../data/admin/adminShared';
import { CLASS_FIELD_KEYS, buildClassDraft, describeClassSlot, parseClassDraft } from '../../utils/buildAdminClassModel';
import { t as tr } from '../../i18n/translate';

// Make sure the value that is selected is also an option, so a value that is not in the list yet is still shown.
const withCurrent = (options, current, label) => (current && !options.some((option) => option.value === current) ? [{ value: current, label: label || current }, ...options] : options);

// Form panel that adds a class or edits one; the checks run before any request is sent.
// The panel of an existing class also holds its slot and booked spots in the heading, the paused switch, the roster and the delete button with its question.
export default function ClassForm({ mode, item, prefill, categoryOptions, levelOptions, trainers, busy, error, fieldErrors, deleteOpen, deleteBusy, onSubmit, onCancel, onRequestDelete, onCancelDelete, onConfirmDelete, onRosterChanged }) {
  // Read the texts of the form.
  const { form: text, schedule, deleteStep } = adminClassesText;
  const { actions } = adminSharedText;
  const isEdit = mode === 'edit';
  // Text draft of the fields and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildClassDraft(item, prefill));
  const [localErrors, setLocalErrors] = useState({});
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[CLASS_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };

  // Options of the selects; the trainer select starts with "No trainer".
  const categories = withCurrent(categoryOptions, draft.category);
  const levels = withCurrent(levelOptions, draft.level);
  const trainerOptions = withCurrent([{ value: '', label: text.noTrainerLabel }, ...trainers.map((trainer) => ({ value: String(trainer.id), label: trainer.fullName }))], draft.trainer, item?.trainerName);
  const dayOptions = schedule.weekdaysLong.map((label, index) => ({ value: String(index), label }));

  // Check the draft; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    // The last session date is required for a new class and for an existing paid class.
    const result = parseClassDraft(draft, { requireEnd: !isEdit || Boolean(item?.isPaid) });
    if (result.error) {
      setLocalErrors(result.error);
      return;
    }
    setLocalErrors({});
    onSubmit({ values: result.values });
  };

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={isEdit ? text.editTitle : text.addTitle} description={isEdit ? describeClassSlot(item) || undefined : undefined} onClose={onCancel} locked={busy || deleteBusy}>
      {isEdit && <p className="text-[11px] text-muted">{text.editHint}</p>}
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <AdminField id="class-name" rule={{ kind: 'title', maxLength: text.limits.name }} label={text.fields.name} required error={errorOf('name')} className="sm:col-span-2 lg:col-span-1">
          <input type="text" value={draft.name} onChange={change('name')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="class-category" rule="choice" label={text.fields.category} required error={errorOf('category')}>
          <select value={draft.category} onChange={change('category')} disabled={busy} className={adminControlClass}>
            {categories.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="class-level" rule="choice" label={text.fields.level} required error={errorOf('level')}>
          <select value={draft.level} onChange={change('level')} disabled={busy} className={adminControlClass}>
            {levels.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="class-day" rule="choice" label={text.fields.day} required error={errorOf('day')}>
          <select value={draft.day} onChange={change('day')} disabled={busy} className={adminControlClass}>
            {dayOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="class-start-time" rule="time" label={text.fields.startTime} required error={errorOf('startTime')}>
          <input type="time" value={draft.startTime} onChange={change('startTime')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="class-duration" rule={{ kind: 'integer', maxLength: 3, min: text.limits.minDuration, max: text.limits.maxDuration }} label={text.fields.duration} required error={errorOf('duration')}>
          <input type="text" inputMode="numeric" value={draft.duration} onChange={change('duration')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="class-capacity" rule={{ kind: 'integer', maxLength: 3, min: text.limits.minCapacity, max: text.limits.maxCapacity }} label={text.fields.capacity} required hint={isEdit ? text.capacityHint : undefined} error={errorOf('capacity')}>
          <input type="text" inputMode="numeric" value={draft.capacity} onChange={change('capacity')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="class-location" rule={{ kind: 'title', maxLength: text.limits.location }} label={text.fields.location} error={errorOf('location')}>
          <input type="text" value={draft.location} onChange={change('location')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="class-trainer" label={text.fields.trainer} error={errorOf('trainer')}>
          <select value={draft.trainer} onChange={change('trainer')} disabled={busy} className={adminControlClass}>
            {trainerOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </AdminField>
        <div className="flex flex-col gap-0.5 border-t border-gold-soft/70 pt-2.5 sm:col-span-2 lg:col-span-3">
          <h3 className="text-[11px] font-extrabold uppercase tracking-wider">{text.priceSection.title}</h3>
          <p className="text-[11px] text-muted">{text.priceSection.note}</p>
        </div>
        <AdminField id="class-price-per-session" rule={{ kind: 'money', maxLength: text.limits.priceMaxLength }} label={text.fields.pricePerSession} hint={text.hints.pricePerSession} error={errorOf('pricePerSession')}>
          <input type="text" inputMode="decimal" value={draft.pricePerSession} onChange={change('pricePerSession')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="class-full-price" rule={{ kind: 'money', maxLength: text.limits.priceMaxLength }} label={text.fields.fullPrice} hint={text.hints.fullPrice} error={errorOf('fullPrice')}>
          <input type="text" inputMode="decimal" value={draft.fullPrice} onChange={change('fullPrice')} placeholder={text.fullPricePlaceholder} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="class-starts-on" rule="date" label={text.fields.startsOn} hint={text.hints.startsOn} error={errorOf('startsOn')}>
          <input type="date" value={draft.startsOn} onChange={change('startsOn')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="class-ends-on" rule={{ kind: 'date', min: draft.startsOn || undefined, minMessage: tr('The end date cannot be before the start date.') }} label={text.fields.endsOn} hint={text.hints.endsOn} required={!isEdit || Boolean(item?.isPaid)} error={errorOf('endsOn')}>
          <input type="date" value={draft.endsOn} onChange={change('endsOn')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="class-description" rule={{ kind: 'multiline', maxLength: text.limits.description }} label={text.fields.description} error={errorOf('description')} className="sm:col-span-2 lg:col-span-3">
          <textarea rows={3} value={draft.description} onChange={change('description')} disabled={busy} className={adminTextareaClass} />
        </AdminField>
        {isEdit && (
          <label className="flex items-center gap-2 text-xs font-semibold sm:col-span-2 lg:col-span-3">
            <input type="checkbox" checked={draft.paused} onChange={(event) => setDraft((current) => ({ ...current, paused: event.target.checked }))} disabled={busy} className="size-4 accent-gold" />
            {text.fields.paused}
          </label>
        )}
        {isEdit && (
          <div className="border-t border-gold-soft/70 pt-2.5 sm:col-span-2 lg:col-span-3">
            <RosterContent item={item} embedded onChanged={onRosterChanged} />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-3">
          <Button type="submit" size="sm" disabled={busy || deleteBusy}>
            {busy ? actions.saving : isEdit ? text.save : text.create}
          </Button>
          <Button type="button" variant="light" size="sm" disabled={busy || deleteBusy} onClick={onCancel}>
            {actions.cancel}
          </Button>
          {isEdit && !deleteOpen && (
            <Button type="button" variant="dark" size="sm" disabled={busy || deleteBusy} onClick={onRequestDelete} className="sm:ml-auto">
              {deleteStep.label}
            </Button>
          )}
        </div>
      </form>
      {isEdit && deleteOpen && <ConfirmStep question={deleteStep.question(item)} confirmLabel={deleteStep.confirm} busy={deleteBusy} onConfirm={onConfirmDelete} onCancel={onCancelDelete} />}
    </Modal>
  );
}
