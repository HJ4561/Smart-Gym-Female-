// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts.
import { adminShopOrdersText } from '../../data/admin/shopOrders';

// Small refund dialog: an optional reason and, for orders, a checkbox that puts the items back in stock.
// The refusal sentence of the backend shows inside the form and the form stays open so the refund can be sent again.
export default function RefundForm({ idPrefix, withRestock = false, busy, error, onSubmit, onCancel }) {
  // Read the texts of the form.
  const { refund } = adminShopOrdersText;
  // Typed reason, the restock checkbox and the message of the local check.
  const [reason, setReason] = useState('');
  const [restock, setRestock] = useState(false);
  const [localError, setLocalError] = useState('');

  // Check the reason and hand the values over.
  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = reason.trim();
    if (trimmed.length > refund.limit) {
      setLocalError(refund.reasonLong);
      return;
    }
    setLocalError('');
    onSubmit({ reason: trimmed, restock });
  };

  // Render the dialog with the field, the checkbox, the refusal sentence and the buttons.
  return (
    <Modal title={refund.title} size="md" onClose={onCancel} locked={busy}>
      <form onSubmit={handleSubmit} noValidate aria-label={refund.title} className="flex flex-col gap-2.5">
        <AdminField id={`${idPrefix}-reason`} rule={{ kind: 'text', maxLength: 200 }} label={refund.reason} hint={refund.reasonHint} error={localError}>
          <input type="text" value={reason} onChange={(event) => setReason(event.target.value)} disabled={busy} className={adminControlClass} />
        </AdminField>
        {withRestock && (
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={restock} onChange={(event) => setRestock(event.target.checked)} disabled={busy} className="size-4 accent-gold" />
            {refund.restock}
          </label>
        )}
        {error && (
          <p role="alert" className="text-[11px] font-medium text-red-700">
            {error}
          </p>
        )}
        <div className="flex items-center gap-2">
          <Button type="submit" size="sm" disabled={busy}>
            {busy ? refund.working : refund.submit}
          </Button>
          <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
            {refund.cancel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
