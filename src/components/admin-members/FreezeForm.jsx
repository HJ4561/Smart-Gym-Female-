// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import Input from '../ui/Input';
// Import texts.
import { adminMembersText } from '../../data/admin/members';

// Form that freezes a membership for a number of days.
export default function FreezeForm({ member, busy, fieldErrors, onSubmit, onCancel }) {
  // Read the texts and the limits of the form.
  const { forms, panel } = adminMembersText;
  const { days: daysLabel, submit, defaultDays, minDays, maxDays, daysError } = forms.freeze;
  // Number of days typed in the field and the message of a failed local check.
  const [days, setDays] = useState(defaultDays);
  const [localError, setLocalError] = useState('');

  // Check the number of days and hand the values over.
  const handleSubmit = (event) => {
    event.preventDefault();
    const value = Number(days);
    if (days.trim() === '' || !Number.isInteger(value) || value < minDays || value > maxDays) {
      setLocalError(daysError);
      return;
    }
    setLocalError('');
    onSubmit({ days: value });
  };

  // Render the field and the buttons.
  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5">
      <Input id={`freeze-days-${member.id}`} label={daysLabel} rule={{ kind: 'integer', maxLength: 3, min: minDays, max: maxDays }} value={days} onChange={(event) => setDays(event.target.value)} error={localError || fieldErrors.days} disabled={busy} className="sm:max-w-xs" />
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
