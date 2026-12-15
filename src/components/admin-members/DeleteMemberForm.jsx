// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import Input from '../ui/Input';
// Import texts.
import { adminMembersText } from '../../data/admin/members';

// Form that deletes a member; the button only works after the confirmation word is typed.
export default function DeleteMemberForm({ member, busy, onSubmit, onCancel }) {
  // Read the texts of the form.
  const { forms, panel } = adminMembersText;
  const { explanation, confirmWord, inputLabel, submit, mismatchError } = forms.delete;
  // Text typed in the confirmation field and the message of a failed local check.
  const [typed, setTyped] = useState('');
  const [localError, setLocalError] = useState('');
  // The confirmation counts only when the word is typed exactly.
  const confirmed = typed.trim() === confirmWord;

  // Check the confirmation word and hand the request over.
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!confirmed) {
      setLocalError(mismatchError);
      return;
    }
    setLocalError('');
    onSubmit();
  };

  // Render the explanation, the confirmation field and the buttons.
  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5">
      <p className="text-xs font-semibold">{explanation(member.fullName)}</p>
      <Input id={`delete-member-${member.id}`} label={inputLabel} value={typed} onChange={(event) => setTyped(event.target.value)} error={localError} disabled={busy} autoComplete="off" className="sm:max-w-xs" />
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" disabled={busy || !confirmed} className="bg-red-700 text-white hover:bg-red-800">
          {busy ? panel.working : submit}
        </Button>
        <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
          {panel.cancel}
        </Button>
      </div>
    </form>
  );
}
