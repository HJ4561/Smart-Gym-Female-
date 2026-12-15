// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { adminShopPromosText } from '../../data/admin/shopPromos';
import { adminSharedText } from '../../data/admin/adminShared';
import { PROMO_FIELD_KEYS, buildPromoDraft, parsePromoDraft } from '../../utils/buildShopPromoModel';
import { t as tr } from '../../i18n/translate';

// Form panel that adds a promo code or edits one; the code itself can only be typed when a code is added.
export default function PromoForm({ mode, promo, busy, error, fieldErrors, onSubmit, onCancel, approvalNotes }) {
  // Read the texts of the form.
  const { form: text } = adminShopPromosText;
  const { actions } = adminSharedText;
  const isEdit = mode === 'edit';
  // Text draft of the fields and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildPromoDraft(promo));
  const [localErrors, setLocalErrors] = useState({});
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[PROMO_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };

  // Check the draft and hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parsePromoDraft(draft, { mode });
    if (result.error) {
      setLocalErrors(result.error);
      return;
    }
    setLocalErrors({});
    onSubmit(result.values);
  };

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={isEdit ? text.editTitle : text.addTitle} description={isEdit ? approvalNotes?.edit : approvalNotes?.add} onClose={onCancel} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {!isEdit && (
          <AdminField id="promo-code" rule={{ kind: 'code', uppercase: true, maxLength: text.limits.codeMax }} label={text.fields.code} required error={errorOf('code')}>
            <input type="text" value={draft.code} onChange={(event) => setDraft((current) => ({ ...current, code: event.target.value.toUpperCase() }))} disabled={busy} className={adminControlClass} />
          </AdminField>
        )}
        <AdminField id="promo-description" rule={{ kind: 'title', maxLength: text.limits.description }} label={text.fields.description} error={errorOf('description')} className={isEdit ? 'sm:col-span-2' : ''}>
          <input type="text" value={draft.description} onChange={change('description')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="promo-percent" rule={{ kind: 'decimal', maxLength: 6, decimals: 2, max: text.limits.maxPercent }} label={text.fields.percent} required error={errorOf('percent')}>
          <input type="text" inputMode="decimal" value={draft.percent} onChange={change('percent')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="promo-max-uses" rule={{ kind: 'integer', maxLength: 6 }} label={text.fields.maxUses} hint={text.maxUsesHint} error={errorOf('maxUses')}>
          <input type="text" inputMode="numeric" value={draft.maxUses} onChange={change('maxUses')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="promo-valid-from" rule="date" label={text.fields.validFrom} error={errorOf('validFrom')}>
          <input type="date" value={draft.validFrom} onChange={change('validFrom')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="promo-valid-until" rule={{ kind: 'date', min: draft.validFrom || undefined, minMessage: tr('The end date cannot be before the start date.') }} label={text.fields.validUntil} error={errorOf('validUntil')}>
          <input type="date" value={draft.validUntil} onChange={change('validUntil')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <label className="flex items-center gap-2 text-xs font-semibold sm:col-span-2 lg:col-span-3">
          <input type="checkbox" checked={draft.active} onChange={(event) => setDraft((current) => ({ ...current, active: event.target.checked }))} disabled={busy} className="size-4 accent-gold" />
          {text.fields.active}
        </label>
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
