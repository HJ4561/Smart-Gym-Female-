// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
// Import texts.
import { adminRegistrationsText } from '../../data/admin/registrations';

// Small form that rejects a signup with an optional reason; a paid signup can also be refunded.
export default function RejectForm({ registration, busy, error, onSubmit, onCancel }) {
  // Read the texts and the limit of the form.
  const { title, reason: reasonLabel, maxReason, reasonError, refund: refundLabel, submit, working, cancel } = adminRegistrationsText.reject;
  // Values typed in the form and the message of a failed local check.
  const [reason, setReason] = useState('');
  const [refund, setRefund] = useState(false);
  const [reasonMessage, setReasonMessage] = useState('');
  // Only a signup with a confirmed payment has money to refund.
  const paid = registration.status === 'payment_confirmed';

  // Check the reason and hand the values over.
  const handleSubmit = (event) => {
    event.preventDefault();
    if (reason.trim().length > maxReason) {
      setReasonMessage(reasonError);
      return;
    }
    onSubmit({ reason: reason.trim(), refund: paid && refund });
  };

  // Render the field, the refund box and the buttons.
  return (
    <Modal title={title} description={registration.fullName} size="md" onClose={onCancel} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5">
        <Input
          id={`reject-reason-${registration.id}`}
          label={reasonLabel}
          required={false}
          rule={{ kind: 'text', maxLength: maxReason }}
          value={reason}
          onChange={(event) => {
            setReasonMessage('');
            setReason(event.target.value);
          }}
          error={reasonMessage}
          disabled={busy}
        />
        {paid && (
          <label className="flex w-fit cursor-pointer items-center gap-1.5 text-[11px] font-semibold">
            <input type="checkbox" checked={refund} onChange={(event) => setRefund(event.target.checked)} disabled={busy} className="size-3.5 accent-gold" />
            {refundLabel}
          </label>
        )}
        <div className="flex items-center gap-2">
          <Button type="submit" size="sm" disabled={busy}>
            {busy ? working : submit}
          </Button>
          <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
            {cancel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
