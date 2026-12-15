// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
// Import texts.
import { adminMembersText } from '../../data/admin/members';

// Form that extends a membership by whole months and records how the desk payment was made.
export default function ExtendForm({ member, busy, fieldErrors, onSubmit, onCancel }) {
  // Read the texts and the limits of the form.
  const { forms, panel } = adminMembersText;
  const { months: monthsLabel, payment: paymentLabel, amount: amountLabel, note: noteLabel, submit, payments, defaultMonths, minMonths, maxMonths, maxNote, monthsError, amountError, noteError } = forms.extend;
  // Values typed in the fields and the messages of failed local checks.
  const [values, setValues] = useState({ months: defaultMonths, payment: payments[0].value, amount: '', note: '' });
  const [errors, setErrors] = useState({});
  // A complimentary extension carries no money.
  const needsAmount = values.payment !== 'complimentary';

  // Change one field and clear its message.
  const change = (field) => (event) => {
    setErrors((current) => ({ ...current, [field]: '' }));
    setValues((current) => ({ ...current, [field]: event.target.value }));
  };

  // Check every field and hand the values over when they are valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const months = Number(values.months);
    const amount = Number(values.amount);
    const found = {};
    if (values.months.trim() === '' || !Number.isInteger(months) || months < minMonths || months > maxMonths) found.months = monthsError;
    if (needsAmount && (values.amount.trim() === '' || !Number.isFinite(amount) || amount <= 0)) found.amount = amountError;
    if (values.note.trim().length > maxNote) found.note = noteError;
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit({ months, payment: values.payment, amount: needsAmount ? amount : undefined, note: values.note });
  };

  // Render the fields and the buttons.
  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5">
      <div className="grid gap-2.5 sm:grid-cols-3">
        <Input id={`extend-months-${member.id}`} label={monthsLabel} rule={{ kind: 'integer', maxLength: 2, min: minMonths, max: maxMonths }} value={values.months} onChange={change('months')} error={errors.months || fieldErrors.months} disabled={busy} />
        <Select id={`extend-payment-${member.id}`} label={paymentLabel} options={payments} value={values.payment} onChange={change('payment')} error={fieldErrors.payment} disabled={busy} />
        {needsAmount && <Input id={`extend-amount-${member.id}`} label={amountLabel} rule={{ kind: 'money', maxLength: 9 }} value={values.amount} onChange={change('amount')} error={errors.amount || fieldErrors.amount} disabled={busy} />}
      </div>
      <Input id={`extend-note-${member.id}`} label={noteLabel} required={false} rule={{ kind: 'text', maxLength: maxNote }} value={values.note} onChange={change('note')} error={errors.note || fieldErrors.note} disabled={busy} />
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" disabled={busy}>
          {busy ? panel.working : submit}
        </Button>
        <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
          {panel.cancel}
        </Button>
      </div>
    </form>
  );
}
