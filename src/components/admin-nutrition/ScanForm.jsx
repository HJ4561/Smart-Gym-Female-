// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { adminNutritionText } from '../../data/admin/nutrition';
import { adminSharedText } from '../../data/admin/adminShared';
import { SCAN_FIELD_KEYS, buildScanDraft, parseScanDraft } from '../../utils/buildScanModel';

// Small form above the scan table that records a new body scan; the date is never asked because the backend sets it.
export default function ScanForm({ busy, error, fieldErrors, onSubmit, onCancel }) {
  // Read the texts of the form.
  const { form: text } = adminNutritionText.inbody;
  const { actions } = adminSharedText;
  // Text draft of the fields and the messages of the local checks.
  const [draft, setDraft] = useState(buildScanDraft);
  const [localErrors, setLocalErrors] = useState({});
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[SCAN_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };

  // Check the draft; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseScanDraft(draft);
    if (result.error) {
      setLocalErrors(result.error);
      return;
    }
    setLocalErrors({});
    onSubmit({ values: result.values });
  };

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={text.title} description={text.hint} onClose={onCancel} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <AdminField id="scan-weight" rule={{ kind: 'decimal', maxLength: 6, decimals: 2, min: text.limits.minWeight, max: text.limits.maxWeight }} label={text.fields.weight} required error={errorOf('weight')}>
          <input type="text" inputMode="decimal" value={draft.weight} onChange={change('weight')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="scan-body-fat" rule={{ kind: 'decimal', maxLength: 5, decimals: 2, max: text.limits.maxBodyFat }} label={text.fields.bodyFat} error={errorOf('bodyFat')}>
          <input type="text" inputMode="decimal" value={draft.bodyFat} onChange={change('bodyFat')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="scan-lean-mass" rule={{ kind: 'decimal', maxLength: 6, decimals: 2, max: text.limits.maxLean }} label={text.fields.leanMass} error={errorOf('leanMass')}>
          <input type="text" inputMode="decimal" value={draft.leanMass} onChange={change('leanMass')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="scan-fat-mass" rule={{ kind: 'decimal', maxLength: 6, decimals: 2, max: text.limits.maxFat }} label={text.fields.fatMass} error={errorOf('fatMass')}>
          <input type="text" inputMode="decimal" value={draft.fatMass} onChange={change('fatMass')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="scan-visceral-fat" rule={{ kind: 'decimal', maxLength: 5, decimals: 2, max: text.limits.maxVisceral }} label={text.fields.visceralFat} error={errorOf('visceralFat')}>
          <input type="text" inputMode="decimal" value={draft.visceralFat} onChange={change('visceralFat')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="scan-notes" rule={{ kind: 'multiline', maxLength: text.limits.notes }} label={text.fields.notes} error={errorOf('notes')} className="sm:col-span-2 lg:col-span-3">
          <textarea rows={2} value={draft.notes} onChange={change('notes')} disabled={busy} className={adminTextareaClass} />
        </AdminField>
        <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
          <Button type="submit" size="sm" disabled={busy}>
            {busy ? actions.saving : text.save}
          </Button>
          <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
            {actions.cancel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
