// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { adminMachinesText } from '../../data/admin/machines';
import { VIDEO_FIELD_KEYS, buildVideoDraft, parseVideoDraft } from '../../utils/buildAdminMachineVideoModel';

// Form that adds a video to a machine or edits one; the checks run before any request is sent.
// The price is fixed to zero and disabled while the free level is chosen.
export default function MachineVideoForm({ mode, video, busy, error, fieldErrors, onSubmit, onCancel }) {
  // Read the texts of the form.
  const { fields, limits, tiers, freeTier, addTitle, editTitle, saveLabel, cancelLabel } = adminMachinesText.videos;
  const isEdit = mode === 'edit';
  // Text draft of the fields and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildVideoDraft(video));
  const [localErrors, setLocalErrors] = useState({});
  const isFree = draft.tier === freeTier;
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[VIDEO_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };

  // Check the draft; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseVideoDraft(draft);
    if (result.error) {
      setLocalErrors(result.error);
      return;
    }
    setLocalErrors({});
    onSubmit({ values: result.values });
  };

  // Render the title, the refusal sentence, the fields and the buttons.
  return (
    <form onSubmit={handleSubmit} noValidate aria-label={isEdit ? editTitle : addTitle} className="grid gap-2.5 rounded-xl bg-alabaster/70 p-3 sm:grid-cols-2">
      <h3 className="text-[10px] font-bold uppercase tracking-wider text-gold-dark sm:col-span-2">{isEdit ? editTitle : addTitle}</h3>
      <FormAlert status={error ? 'error' : 'idle'} message={error} className="sm:col-span-2" />
      <AdminField id="video-title" rule={{ kind: 'title', maxLength: limits.title }} label={fields.title} required error={errorOf('title')} className="sm:col-span-2">
        <input type="text" value={draft.title} onChange={change('title')} disabled={busy} className={adminControlClass} />
      </AdminField>
      <AdminField id="video-tier" rule="choice" label={fields.tier} required error={errorOf('tier')}>
        <select value={draft.tier} onChange={change('tier')} disabled={busy} className={adminControlClass}>
          {tiers.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </AdminField>
      <AdminField id="video-price" rule={{ kind: 'money', maxLength: limits.price }} label={fields.price} required={!isFree} error={errorOf('price')}>
        <input type="text" inputMode="decimal" value={isFree ? '0' : draft.price} onChange={change('price')} disabled={busy || isFree} className={adminControlClass} />
      </AdminField>
      <AdminField id="video-url" rule="url" label={fields.url} required error={errorOf('url')} className="sm:col-span-2">
        <input type="url" inputMode="url" autoComplete="off" value={draft.url} onChange={change('url')} disabled={busy} className={adminControlClass} />
      </AdminField>
      <AdminField id="video-minutes" rule={{ kind: 'integer', maxLength: limits.minutes, min: 1 }} label={fields.minutes} error={errorOf('minutes')}>
        <input type="text" inputMode="numeric" value={draft.minutes} onChange={change('minutes')} disabled={busy} className={adminControlClass} />
      </AdminField>
      <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
        <Button type="submit" size="sm" disabled={busy}>
          {saveLabel}
        </Button>
        <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
          {cancelLabel}
        </Button>
      </div>
    </form>
  );
}
