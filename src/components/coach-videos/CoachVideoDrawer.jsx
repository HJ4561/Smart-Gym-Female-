// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import Drawer from '../ui/Drawer';
import FormAlert from '../ui/FormAlert';
import ConfirmStep from '../admin-shared/ConfirmStep';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
import CoachMachinePicker from './CoachMachinePicker';
import CoachVideoThumbnail from './CoachVideoThumbnail';
import CoachVideoThumbnailField from './CoachVideoThumbnailField';
import CoachVideoTierPicker from './CoachVideoTierPicker';
// Import texts and helpers.
import { adminMachinesText } from '../../data/admin/machines';
import { coachVideosText } from '../../data/coach/videos';
import { COACH_VIDEO_FIELD_KEYS, buildCoachVideoDraft, parseCoachVideoDraft } from '../../utils/buildCoachVideoModel';

// Side panel that adds a video to a machine or edits one; the checks run before any request is sent.
// An edit shows the pending-change banner, the preview with the thumbnail controls, and Delete and Hide buttons in the footer.
// "danger" holds the hide, show and delete handlers and the open delete question; "thumbnail" holds the upload state and handler.
export default function CoachVideoDrawer({ mode, video, busy, error, fieldErrors, danger, thumbnail, onSubmit, onCancel }) {
  // Read the texts of the panel.
  const { form } = coachVideosText;
  const { limits } = adminMachinesText.videos;
  const isEdit = mode === 'edit';
  // Text draft of the fields, the chosen machine and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildCoachVideoDraft(video));
  const [machine, setMachine] = useState(null);
  const [localErrors, setLocalErrors] = useState({});
  const isFree = draft.tier === adminMachinesText.videos.freeTier;
  // Once members bought a video its level cannot change.
  const tierLocked = isEdit && video.purchases > 0;
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[COACH_VIDEO_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };
  // Choose a level.
  const changeTier = (tier) => {
    setLocalErrors((current) => ({ ...current, tier: '' }));
    setDraft((current) => ({ ...current, tier }));
  };
  // Remember the picked machine and forget its message.
  const chooseMachine = (picked) => {
    setLocalErrors((current) => ({ ...current, machine: '' }));
    setMachine(picked);
  };

  // Check the draft; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseCoachVideoDraft(draft, machine, { requireMachine: !isEdit });
    if (result.error) {
      setLocalErrors(result.error);
      return;
    }
    setLocalErrors({});
    onSubmit({ values: result.values });
  };

  // Render the title, the banner, the fields and the footer buttons.
  return (
    <Drawer
      title={isEdit ? video.title : form.addTitle}
      description={isEdit ? form.editDescription(video.exercise, video.tierLabel) : form.addDescription}
      onClose={onCancel}
      locked={busy || danger.rowBusy || thumbnail.busy}
      footer={(close) => (
        <>
          {isEdit && (
            <div className="mr-auto flex flex-wrap items-center gap-2">
              <Button type="button" variant="soft" size="sm" disabled={busy || danger.rowBusy} onClick={danger.onAskDelete}>
                {form.deleteLabel}
              </Button>
              <Button type="button" variant="soft" size="sm" disabled={busy || danger.rowBusy} onClick={danger.onToggle}>
                {video.active ? form.hideLabel : form.showLabel}
              </Button>
            </div>
          )}
          <Button type="button" variant="light" size="sm" disabled={busy} onClick={close}>
            {form.cancelLabel}
          </Button>
          <Button type="submit" form="coach-video-form" size="sm" disabled={busy}>
            {busy ? form.savingLabel : form.saveLabel}
          </Button>
        </>
      )}
    >
      {isEdit && video.pendingFields.length > 0 && <FormAlert status="info" message={form.pendingBanner} />}
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      {danger.deleteStep && <ConfirmStep question={form.deleteQuestion} confirmLabel={form.deleteConfirm} busy={danger.deleteStep.busy} error={danger.deleteStep.error} onConfirm={danger.onConfirmDelete} onCancel={danger.onCancelDelete} />}
      <form id="coach-video-form" onSubmit={handleSubmit} noValidate aria-label={isEdit ? video.title : form.addTitle} className="grid gap-2.5 sm:grid-cols-2">
        {isEdit ? (
          <div className="grid min-w-0 gap-3 sm:col-span-2 sm:grid-cols-[minmax(0,1fr)_11rem]">
            <div className="flex min-w-0 flex-col gap-1">
              <CoachVideoThumbnail url={video.thumbnailUrl} title={video.title} />
              <p className="break-words text-xs font-extrabold">{draft.title.trim() || video.title}</p>
              <p className="text-[10.5px] text-muted">
                {form.preview.title} — {form.preview.hint}
              </p>
            </div>
            <CoachVideoThumbnailField video={video} busy={thumbnail.busy} error={thumbnail.error} onUpload={thumbnail.onUpload} />
          </div>
        ) : (
          <CoachMachinePicker machine={machine} error={errorOf('machine')} disabled={busy} onChange={chooseMachine} />
        )}
        <CoachVideoTierPicker value={draft.tier} disabled={busy} locked={tierLocked} onChange={changeTier} />
        <AdminField id="coach-video-title" rule={{ kind: 'title', maxLength: limits.title }} label={form.fields.title} required error={errorOf('title')} className="sm:col-span-2">
          <input type="text" value={draft.title} onChange={change('title')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="coach-video-url" rule="url" label={form.fields.url} required error={errorOf('url')} className="sm:col-span-2">
          <input type="url" inputMode="url" autoComplete="off" value={draft.url} onChange={change('url')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="coach-video-minutes" rule={{ kind: 'integer', maxLength: limits.minutes, min: 1 }} label={form.fields.minutes} error={errorOf('minutes')}>
          <input type="text" inputMode="numeric" value={draft.minutes} onChange={change('minutes')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="coach-video-price" rule={{ kind: 'money', maxLength: limits.price }} label={form.fields.price} required={!isFree} error={errorOf('price')}>
          <input type="text" inputMode="decimal" value={isFree ? '0' : draft.price} onChange={change('price')} disabled={busy || isFree} className={adminControlClass} />
        </AdminField>
        <AdminField id="coach-video-description" rule={{ kind: 'multiline', maxLength: form.limits.description }} label={form.fields.description} error={errorOf('description')} className="sm:col-span-2">
          <textarea rows={3} value={draft.description} onChange={change('description')} disabled={busy} className={adminTextareaClass} />
        </AdminField>
      </form>
    </Drawer>
  );
}
