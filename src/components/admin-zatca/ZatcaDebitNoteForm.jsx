// Import React helpers.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { adminZatcaText } from '../../data/admin/zatca';
import { DEBIT_TEXT_MAX, buildDebitDraft, parseDebitDraft } from '../../utils/buildZatcaForms';

// Dialog that adds a debit note to an invoice: the extra amount with VAT, the reason, an optional description and how the money was collected.
// The checks of the form run first; the messages of the backend appear under the matching fields.
export default function ZatcaDebitNoteForm({ document, busy, error, fieldErrors, onSubmit, onClose }) {
  // Read the texts of the dialog.
  const { title, description, fields, amountHint, collectedOptions, submitLabel, cancelLabel } = adminZatcaText.invoices.debitForm;
  // The values of the form and the messages of the checks made in the browser.
  const [draft, setDraft] = useState(buildDebitDraft);
  const [localErrors, setLocalErrors] = useState({});
  // Change one value and forget the message of that field.
  const change = (name, value) => {
    setDraft((current) => ({ ...current, [name]: value }));
    setLocalErrors((current) => ({ ...current, [name]: undefined }));
  };
  // Message of a field: the check of the form first, then the message of the backend.
  const errorOf = (name, backendName = name) => localErrors[name] || fieldErrors[backendName] || '';

  // Check the values and hand them over to the owner of the dialog.
  const submit = (event) => {
    event.preventDefault();
    const parsed = parseDebitDraft(draft);
    if (parsed.error) {
      setLocalErrors(parsed.error);
      return;
    }
    onSubmit(parsed.values);
  };

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={title} description={description(document.number)} size="md" onClose={onClose} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} className="mb-2.5" />
      <form onSubmit={submit} noValidate className="grid gap-2.5 sm:grid-cols-2">
        <AdminField id="zatca-debit-amount" rule={{ kind: 'money', min: 0.01 }} label={fields.amount} hint={amountHint} error={errorOf('amount')} required className="sm:col-span-2">
          <input type="text" inputMode="decimal" autoComplete="off" value={draft.amount} disabled={busy} onChange={(event) => change('amount', event.target.value)} className={adminControlClass} />
        </AdminField>
        <AdminField id="zatca-debit-reason" rule={{ kind: 'text', maxLength: DEBIT_TEXT_MAX }} label={fields.reason} error={errorOf('reason')} required className="sm:col-span-2">
          <input type="text" maxLength={DEBIT_TEXT_MAX} value={draft.reason} disabled={busy} onChange={(event) => change('reason', event.target.value)} className={adminControlClass} />
        </AdminField>
        <AdminField id="zatca-debit-description" rule={{ kind: 'text', maxLength: DEBIT_TEXT_MAX }} label={fields.description} error={errorOf('description')} className="sm:col-span-2">
          <input type="text" maxLength={DEBIT_TEXT_MAX} value={draft.description} disabled={busy} onChange={(event) => change('description', event.target.value)} className={adminControlClass} />
        </AdminField>
        <AdminField id="zatca-debit-collected" label={fields.collectedWith} error={errorOf('collectedWith', 'collected_with')} className="sm:col-span-2">
          <select value={draft.collectedWith} disabled={busy} onChange={(event) => change('collectedWith', event.target.value)} className={adminControlClass}>
            {collectedOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </AdminField>
        <div className="flex items-center justify-end gap-2 sm:col-span-2">
          <Button type="button" size="sm" variant="soft" disabled={busy} onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button type="submit" size="sm" disabled={busy} icon={busy ? <Spinner className="size-3.5" /> : undefined}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
