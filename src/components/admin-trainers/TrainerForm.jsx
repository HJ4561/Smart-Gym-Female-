// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
import TrainerPhotoField from './TrainerPhotoField';
// Import texts and helpers.
import { adminTrainersText } from '../../data/admin/trainers';
import { adminSharedText } from '../../data/admin/adminShared';
import { TRAINER_FIELD_KEYS, buildTrainerDraft, parseTrainerDraft } from '../../utils/buildAdminTrainerModel';
import { validateImageFile } from '../../utils/buildImageForm';

// Form panel that adds a trainer or edits one; the checks run before any request is sent.
export default function TrainerForm({ mode, trainer, busy, error, fieldErrors, onSubmit, onCancel }) {
  // Read the texts of the form.
  const { form: text } = adminTrainersText;
  const { actions } = adminSharedText;
  const isEdit = mode === 'edit';
  // Text draft of the fields, the chosen photo and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildTrainerDraft(trainer));
  const [file, setFile] = useState(null);
  const [localErrors, setLocalErrors] = useState({});
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[TRAINER_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };
  // Update one checkbox of the draft.
  const toggle = (field) => (event) => setDraft((current) => ({ ...current, [field]: event.target.checked }));

  // Check the draft and the photo; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseTrainerDraft(draft, { isEdit });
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

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={isEdit ? text.editTitle : text.addTitle} onClose={onCancel} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <AdminField id="trainer-first-name" rule={{ kind: 'personName', maxLength: text.limits.name }} label={text.fields.firstName} required error={errorOf('firstName')}>
          <input type="text" value={draft.firstName} onChange={change('firstName')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="trainer-last-name" rule={{ kind: 'personName', maxLength: text.limits.name }} label={text.fields.lastName} required error={errorOf('lastName')}>
          <input type="text" value={draft.lastName} onChange={change('lastName')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="trainer-email" rule={{ kind: 'email' }} label={text.fields.email} required={!isEdit} hint={isEdit ? text.emailReadOnlyHint : undefined} error={errorOf('email')}>
          <input type="email" value={draft.email} onChange={change('email')} readOnly={isEdit} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="trainer-phone" rule={{ kind: 'phone' }} label={text.fields.phone} error={errorOf('phone')}>
          <input type="tel" value={draft.phone} onChange={change('phone')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="trainer-title" rule={{ kind: 'title', maxLength: text.limits.title }} label={text.fields.title} error={errorOf('title')}>
          <input type="text" value={draft.title} onChange={change('title')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="trainer-rate" rule={{ kind: 'money', maxLength: 9, max: text.limits.maxRate }} label={text.fields.hourlyRate} error={errorOf('hourlyRate')}>
          <input type="text" inputMode="decimal" value={draft.hourlyRate} onChange={change('hourlyRate')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="trainer-years" rule={{ kind: 'integer', maxLength: 2, max: text.limits.maxYears }} label={text.fields.yearsExperience} error={errorOf('yearsExperience')}>
          <input type="text" inputMode="numeric" value={draft.yearsExperience} onChange={change('yearsExperience')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="trainer-specialties" rule={{ kind: 'title', maxLength: 200 }} label={text.fields.specialties} hint={text.specialtiesHint} error={errorOf('specialties')} className="sm:col-span-2">
          <input type="text" value={draft.specialties} onChange={change('specialties')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="trainer-bio" rule={{ kind: 'multiline', maxLength: text.limits.bio }} label={text.fields.bio} error={errorOf('bio')} className="sm:col-span-2 lg:col-span-3">
          <textarea rows={3} value={draft.bio} onChange={change('bio')} disabled={busy} className={adminTextareaClass} />
        </AdminField>
        <TrainerPhotoField id="trainer-photo" trainer={trainer} file={file} error={errorOf('photo')} disabled={busy} onChange={handleFile} />
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2 lg:col-span-3">
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={draft.verified} onChange={toggle('verified')} disabled={busy} className="size-4 accent-gold" />
            {text.fields.verified}
          </label>
          {isEdit && (
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input type="checkbox" checked={draft.accepting} onChange={toggle('accepting')} disabled={busy} className="size-4 accent-gold" />
              {text.fields.accepting}
            </label>
          )}
        </div>
        <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
          <Button type="submit" size="sm" disabled={busy}>
            {busy ? actions.saving : isEdit ? text.save : text.create}
          </Button>
          <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
            {actions.cancel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
