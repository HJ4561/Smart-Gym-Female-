// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
import ConfirmStep from '../admin-shared/ConfirmStep';
import NutritionistPhotoField from './NutritionistPhotoField';
import NutritionistPhoneInput from './NutritionistPhoneInput';
// Import texts and helpers.
import { adminNutritionText } from '../../data/admin/nutrition';
import { adminSharedText } from '../../data/admin/adminShared';
import { NUTRITIONIST_FIELD_KEYS, buildNutritionistDraft, joinPhone, parseNutritionistDraft, readNationalPhone } from '../../utils/buildAdminNutritionistModel';
import { validateImageFile } from '../../utils/buildImageForm';

// Form panel that adds a nutritionist or edits one; the checks run before any request is sent.
// While a nutritionist is edited, the form also offers to delete that nutritionist after a confirmation.
export default function NutritionistForm({ mode, item, busy, error, fieldErrors, onSubmit, onCancel, onDelete, onDeleteReset, deleteBusy = false, deleteError = '' }) {
  // Read the texts of the form.
  const { form: text, remove } = adminNutritionText.nutritionists;
  const { actions } = adminSharedText;
  const isEdit = mode === 'edit';
  // Every control stays locked while the form is saved or the nutritionist is deleted.
  const locked = busy || deleteBusy;
  // Text draft of the fields, the chosen photo and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildNutritionistDraft(item));
  const [file, setFile] = useState(null);
  const [localErrors, setLocalErrors] = useState({});
  // True while the confirm question of the delete step is open.
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[NUTRITIONIST_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };
  // Update one checkbox of the draft.
  const toggle = (field) => (event) => setDraft((current) => ({ ...current, [field]: event.target.checked }));
  // Digits that follow the fixed country code; null when the stored number has another country code and is edited as plain text.
  const nationalPhone = readNationalPhone(draft.phone, text.phonePrefix);
  // The typed digits are joined to the country code before they enter the draft.
  const changeNationalPhone = (event) => {
    setLocalErrors((current) => ({ ...current, phone: '' }));
    setDraft((current) => ({ ...current, phone: joinPhone(text.phonePrefix, event.target.value) }));
  };

  // Check the draft and the photo; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseNutritionistDraft(draft, { isEdit });
    const photoProblem = validateImageFile(file);
    if (result.error || photoProblem) {
      setLocalErrors({ ...(result.error ?? {}), ...(photoProblem ? { photo: photoProblem } : {}) });
      return;
    }
    setLocalErrors({});
    onSubmit({ values: result.values, file });
  };
  // Remember the chosen photo and check it at once, so the message shows before saving.
  const handleFile = (chosen) => {
    setFile(chosen);
    setLocalErrors((current) => ({ ...current, photo: validateImageFile(chosen) }));
  };
  // Close the confirm question and forget the refusal of an earlier delete.
  const cancelDelete = () => {
    setConfirmingDelete(false);
    onDeleteReset?.();
  };

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={isEdit ? text.editTitle : text.addTitle} onClose={onCancel} locked={locked}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <AdminField id="nutritionist-first-name" rule={{ kind: 'personName', maxLength: text.limits.name }} label={text.fields.firstName} required error={errorOf('firstName')}>
          <input type="text" value={draft.firstName} onChange={change('firstName')} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="nutritionist-last-name" rule={{ kind: 'personName', maxLength: text.limits.name }} label={text.fields.lastName} required error={errorOf('lastName')}>
          <input type="text" value={draft.lastName} onChange={change('lastName')} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="nutritionist-email" rule={{ kind: 'email' }} label={text.fields.email} required={!isEdit} hint={isEdit ? text.emailReadOnlyHint : text.emailExistingHint} error={errorOf('email')}>
          <input type="email" value={draft.email} onChange={change('email')} readOnly={isEdit} disabled={locked} className={adminControlClass} />
        </AdminField>
        {nationalPhone === null ? (
          <AdminField id="nutritionist-phone" rule={{ kind: 'phone' }} label={text.fields.phone} error={errorOf('phone')}>
            <input type="tel" value={draft.phone} onChange={change('phone')} disabled={locked} className={adminControlClass} />
          </AdminField>
        ) : (
          <AdminField id="nutritionist-phone" rule={{ kind: 'saudiMobile' }} label={text.fields.phone} error={errorOf('phone')}>
            <NutritionistPhoneInput value={nationalPhone} onChange={changeNationalPhone} disabled={locked} />
          </AdminField>
        )}
        <AdminField id="nutritionist-title" rule={{ kind: 'title', maxLength: text.limits.title }} label={text.fields.title} error={errorOf('title')}>
          <input type="text" value={draft.title} onChange={change('title')} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="nutritionist-credentials" rule={{ kind: 'title', maxLength: text.limits.credentials }} label={text.fields.credentials} error={errorOf('credentials')}>
          <input type="text" value={draft.credentials} onChange={change('credentials')} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="nutritionist-rate" rule={{ kind: 'money', maxLength: 9, max: text.limits.maxRate }} label={text.fields.hourlyRate} error={errorOf('hourlyRate')}>
          <input type="text" inputMode="decimal" value={draft.hourlyRate} onChange={change('hourlyRate')} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="nutritionist-years" rule={{ kind: 'integer', maxLength: 2, max: text.limits.maxYears }} label={text.fields.yearsExperience} error={errorOf('yearsExperience')}>
          <input type="text" inputMode="numeric" value={draft.yearsExperience} onChange={change('yearsExperience')} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="nutritionist-specialties" rule={{ kind: 'title', maxLength: 200 }} label={text.fields.specialties} hint={text.specialtiesHint} error={errorOf('specialties')}>
          <input type="text" value={draft.specialties} onChange={change('specialties')} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="nutritionist-bio" rule={{ kind: 'multiline', maxLength: text.limits.bio }} label={text.fields.bio} error={errorOf('bio')} className="sm:col-span-2 lg:col-span-3">
          <textarea rows={3} value={draft.bio} onChange={change('bio')} disabled={locked} className={adminTextareaClass} />
        </AdminField>
        <NutritionistPhotoField id="nutritionist-photo" item={item} file={file} error={errorOf('photo')} disabled={locked} onChange={handleFile} />
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2 lg:col-span-3">
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={draft.verified} onChange={toggle('verified')} disabled={locked} className="size-4 accent-gold" />
            {text.fields.verified}
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={draft.accepting} onChange={toggle('accepting')} disabled={locked} className="size-4 accent-gold" />
            {text.fields.accepting}
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-3">
          <Button type="submit" size="sm" disabled={locked}>
            {busy ? actions.saving : isEdit ? text.save : text.create}
          </Button>
          <Button type="button" variant="light" size="sm" disabled={locked} onClick={onCancel}>
            {actions.cancel}
          </Button>
          {isEdit && onDelete && !confirmingDelete && (
            <Button type="button" variant="light" size="sm" disabled={locked} onClick={() => setConfirmingDelete(true)} className="ml-auto text-red-700 hover:bg-red-50">
              {remove.label}
            </Button>
          )}
        </div>
        {isEdit && onDelete && confirmingDelete && (
          <div className="sm:col-span-2 lg:col-span-3">
            <ConfirmStep question={remove.question(item)} confirmLabel={remove.confirmLabel} busy={deleteBusy} error={deleteError} onConfirm={() => onDelete(item)} onCancel={cancelDelete} />
          </div>
        )}
      </form>
    </Modal>
  );
}
