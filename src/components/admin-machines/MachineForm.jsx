// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
import ConfirmStep from '../admin-shared/ConfirmStep';
// Import texts and helpers.
import { adminMachinesText } from '../../data/admin/machines';
import { adminSharedText } from '../../data/admin/adminShared';
import { MACHINE_FIELD_KEYS, buildMachineDraft, parseMachineDraft } from '../../utils/buildAdminMachineModel';
import { uploadAdminMachineImage } from '../../api/adminMachines.api';
import { ApiError } from '../../api/httpClient';
import { t as tr } from '../../i18n/translate';

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const PHOTO_MAX = 4 * 1024 * 1024;

// The machine photo: shown, and replaced by picking a file; it saves straight away (no need to press Save).
function MachinePhoto({ machineId, url, disabled, onUploaded }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) return setError(tr('Use a JPEG, PNG or WebP image.'));
    if (file.size > PHOTO_MAX) return setError(tr('Image must be under 4 MB.'));
    setError('');
    setBusy(true);
    try {
      const machine = await uploadAdminMachineImage({ id: machineId, file });
      onUploaded(machine.imageUrl);
    } catch (err) {
      const fieldMessage = err instanceof ApiError ? [err.fieldErrors?.image].flat().find(Boolean) : '';
      setError(fieldMessage || (err instanceof ApiError && err.detail) || tr('Could not upload the photo. Please try again.'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-3">
      <span className="text-[11px] font-bold">{tr("Machine photo")}</span>
      <div className="flex items-center gap-3">
        <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-alabaster">
          {url ? <img src={url} alt={tr("Machine photo")} className="size-full object-cover" /> : <div className="img-placeholder size-full" aria-hidden="true" />}
        </div>
        <label className={`inline-flex cursor-pointer items-center rounded-full bg-gold-soft px-3 py-1.5 text-xs font-semibold ${disabled || busy ? 'pointer-events-none opacity-60' : 'hover:bg-gold/60'}`}>
          {busy ? 'Uploading…' : url ? tr('Change photo') : tr('Upload photo')}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pick} disabled={disabled || busy} />
        </label>
        <span className="text-[10px] text-muted">{tr("JPEG, PNG or WebP, under 4 MB. Members see it in the Machine Guide.")}</span>
      </div>
      {error && <p role="alert" className="text-[11px] text-red-600">{error}</p>}
    </div>
  );
}

// Look of the two switches at the end of the form.
const switchLabelClass = 'inline-flex w-fit items-center gap-2 text-xs font-semibold';

// Form panel that adds a machine or edits one; the checks run before any request is sent.
// While a machine is edited the panel also offers the delete question and the way to its videos.
export default function MachineForm({ mode, machine, categories, muscles, busy, error, fieldErrors, deleteBusy, deleteError, onSubmit, onCancel, onDelete, onTakeOffline, onManageVideos }) {
  // Read the texts of the form.
  const { form: text } = adminMachinesText;
  const { actions } = adminSharedText;
  const { fields, placeholders, switches, limits } = text;
  const { manageVideosIcon: VideosIcon, deleteIcon: DeleteIcon } = text;
  const isEdit = mode === 'edit';
  // Text draft of the fields and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildMachineDraft(machine));
  const [localErrors, setLocalErrors] = useState({});
  // Whether the delete question is open.
  const [deleting, setDeleting] = useState(false);
  // A machine with logged sets cannot be deleted; the backend decides when the figure is unknown.
  const hasLoggedSets = isEdit && (machine?.totalEntries ?? 0) > 0;
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[MACHINE_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };
  // Update one switch of the draft from a checkbox event.
  const toggle = (field) => (event) => setDraft((current) => ({ ...current, [field]: event.target.checked }));

  // Check the draft; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseMachineDraft(draft, { categories, muscles });
    if (result.error) {
      setLocalErrors(result.error);
      return;
    }
    setLocalErrors({});
    onSubmit({ values: result.values });
  };

  // The whole form is locked while a save or a delete request runs.
  const locked = busy || deleteBusy;

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={isEdit ? text.editTitle : text.addTitle} description={isEdit ? text.editDescription(machine) : text.addDescription} onClose={onCancel} locked={locked}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <AdminField id="machine-name" rule={{ kind: 'title', maxLength: limits.name }} label={fields.name} required error={errorOf('name')}>
          <input type="text" value={draft.name} onChange={change('name')} placeholder={placeholders.name} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="machine-category" rule="choice" label={fields.category} required error={errorOf('category')}>
          <select value={draft.category} onChange={change('category')} disabled={locked} className={adminControlClass}>
            <option value="">{text.categoryPlaceholder}</option>
            {categories.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="machine-muscle" rule="choice" label={fields.primaryMuscle} required error={errorOf('primaryMuscle')}>
          <select value={draft.primaryMuscle} onChange={change('primaryMuscle')} disabled={locked} className={adminControlClass}>
            <option value="">{text.musclePlaceholder}</option>
            {muscles.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="machine-equipment" rule={{ kind: 'title', maxLength: limits.equipmentType }} label={fields.equipmentType} error={errorOf('equipmentType')}>
          <input type="text" value={draft.equipmentType} onChange={change('equipmentType')} placeholder={placeholders.equipmentType} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="machine-code" rule={{ kind: 'text', maxLength: limits.machineCode }} label={fields.machineCode} error={errorOf('machineCode')}>
          <input type="text" value={draft.machineCode} onChange={change('machineCode')} placeholder={placeholders.machineCode} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="machine-rest" rule={{ kind: 'integer', maxLength: 3, max: limits.maxRest }} label={fields.restSeconds} error={errorOf('restSeconds')}>
          <input type="text" inputMode="numeric" value={draft.restSeconds} onChange={change('restSeconds')} placeholder={placeholders.restSeconds} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="machine-weight" rule={{ kind: 'decimal', maxLength: 7, decimals: 2, max: limits.maxWeight }} label={fields.weightKg} error={errorOf('weightKg')}>
          <input type="text" inputMode="decimal" value={draft.weightKg} onChange={change('weightKg')} placeholder={placeholders.weightKg} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="machine-intensity" rule={{ kind: 'text', maxLength: limits.targetIntensity }} label={fields.targetIntensity} error={errorOf('targetIntensity')}>
          <input type="text" value={draft.targetIntensity} onChange={change('targetIntensity')} placeholder={placeholders.targetIntensity} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="machine-cadence" rule={{ kind: 'text', maxLength: limits.cadence }} label={fields.cadence} error={errorOf('cadence')}>
          <input type="text" value={draft.cadence} onChange={change('cadence')} placeholder={placeholders.cadence} disabled={locked} className={adminControlClass} />
        </AdminField>
        <AdminField id="machine-video" rule={{ kind: 'url', maxLength: limits.url, hint: '' }} label={fields.videoUrl} error={errorOf('videoUrl')} className="lg:col-span-2">
          <input type="text" inputMode="url" value={draft.videoUrl} onChange={change('videoUrl')} placeholder={placeholders.url} disabled={locked} className={adminControlClass} />
        </AdminField>
        {isEdit ? (
          <MachinePhoto machineId={machine?.id} url={draft.imageUrl} disabled={locked}
            onUploaded={(url) => setDraft((current) => ({ ...current, imageUrl: url }))} />
        ) : (
          <p className="text-[11px] text-muted sm:col-span-2 lg:col-span-3">{tr("You can add a photo after the machine is saved.")}</p>
        )}
        <AdminField id="machine-description" rule={{ kind: 'multiline', maxLength: limits.description }} label={fields.description} error={errorOf('description')} className="sm:col-span-2 lg:col-span-3">
          <textarea rows={2} value={draft.description} onChange={change('description')} placeholder={placeholders.description} disabled={locked} className={adminTextareaClass} />
        </AdminField>
        <AdminField id="machine-setup" rule={{ kind: 'multiline', maxLength: limits.setup }} label={fields.setupInstructions} error={errorOf('setupInstructions')} className="sm:col-span-2 lg:col-span-3">
          <textarea rows={3} value={draft.setupInstructions} onChange={change('setupInstructions')} placeholder={placeholders.setupInstructions} disabled={locked} className={adminTextareaClass} />
        </AdminField>
        <AdminField id="machine-cues" rule={{ kind: 'multiline', maxLength: 2000 }} label={fields.techniqueCues} error={errorOf('techniqueCues')} className="sm:col-span-2 lg:col-span-3">
          <textarea rows={3} value={draft.techniqueCues} onChange={change('techniqueCues')} placeholder={placeholders.techniqueCues} disabled={locked} className={adminTextareaClass} />
        </AdminField>
        <div className="flex flex-col gap-2 sm:col-span-2 lg:col-span-3">
          <label className={switchLabelClass}>
            <input type="checkbox" checked={draft.isCompound} onChange={toggle('isCompound')} disabled={locked} className="size-4 accent-gold" />
            {switches.compound}
          </label>
          <div className="flex flex-col gap-0.5">
            <label className={switchLabelClass}>
              <input type="checkbox" checked={draft.isActive} onChange={toggle('isActive')} disabled={locked} className="size-4 accent-gold" />
              {switches.inService}
            </label>
            <p className="pl-6 text-[10px] text-muted">{switches.inServiceHint}</p>
          </div>
        </div>
        {isEdit && (
          <div className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between lg:col-span-3">
            <p className="text-[10.5px] text-muted">{text.videosNote}</p>
            <Button type="button" variant="light" size="xs" disabled={locked} onClick={() => onManageVideos(machine)} icon={<VideosIcon aria-hidden="true" className="size-4" />}>
              {text.manageVideos}
            </Button>
          </div>
        )}
        {deleting ? (
          <div className="sm:col-span-2 lg:col-span-3">
            <ConfirmStep question={text.deleteQuestion(machine)} confirmLabel={text.deleteConfirm} busy={deleteBusy} error={deleteError} onConfirm={() => onDelete(machine)} onCancel={() => setDeleting(false)}>
              {deleteError && machine.active && (
                <Button type="button" variant="soft" size="sm" disabled={deleteBusy} onClick={() => onTakeOffline(machine)}>
                  {text.takeOfflineInstead}
                </Button>
              )}
            </ConfirmStep>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-3">
            <Button type="submit" size="sm" disabled={locked}>
              {busy ? actions.saving : isEdit ? text.save : text.create}
            </Button>
            <Button type="button" variant="light" size="sm" disabled={locked} onClick={onCancel}>
              {actions.cancel}
            </Button>
            {isEdit && (
              <Button type="button" variant="light" size="sm" disabled={locked || hasLoggedSets} onClick={() => setDeleting(true)} icon={<DeleteIcon aria-hidden="true" className="size-4" />} className="ml-auto text-red-700">
                {text.deleteLabel}
              </Button>
            )}
          </div>
        )}
        {isEdit && hasLoggedSets && !deleting && <p className="text-[10.5px] text-muted sm:col-span-2 lg:col-span-3">{text.deleteBlocked}</p>}
      </form>
    </Modal>
  );
}
