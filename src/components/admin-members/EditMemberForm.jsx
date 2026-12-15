// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import Input from '../ui/Input';
// Import texts.
import { adminMembersText } from '../../data/admin/members';

// Split a full name at the first space into a first name and a last name; a name that is only the email address stays empty.
function splitName(member) {
  if (!member.fullName || member.fullName === member.email) return { firstName: '', lastName: '' };
  const [firstName, ...rest] = member.fullName.split(' ');
  return { firstName, lastName: rest.join(' ') };
}

// Form that edits the first name, the last name and the phone number of a member.
export default function EditMemberForm({ member, busy, fieldErrors, onSubmit, onCancel }) {
  // Read the texts of the form.
  const { forms, panel } = adminMembersText;
  const { firstName: firstNameLabel, lastName: lastNameLabel, phone: phoneLabel, submit, firstNameError } = forms.edit;
  // Values typed in the fields, starting from the data of the row, and the message of a failed local check.
  const [values, setValues] = useState(() => ({ ...splitName(member), phone: member.phone ?? '' }));
  const [firstNameMessage, setFirstNameMessage] = useState('');

  // Change one field.
  const change = (field) => (event) => {
    if (field === 'firstName') setFirstNameMessage('');
    setValues((current) => ({ ...current, [field]: event.target.value }));
  };

  // Check the first name and hand the values over.
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!values.firstName.trim()) {
      setFirstNameMessage(firstNameError);
      return;
    }
    onSubmit({ firstName: values.firstName.trim(), lastName: values.lastName.trim(), phone: values.phone.trim() });
  };

  // Render the fields and the buttons.
  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5">
      <div className="grid gap-2.5 sm:grid-cols-3">
        <Input id={`edit-first-${member.id}`} rule={{ kind: 'personName', maxLength: 100 }} label={firstNameLabel} value={values.firstName} onChange={change('firstName')} error={firstNameMessage || fieldErrors.first_name} disabled={busy} />
        <Input id={`edit-last-${member.id}`} required={false} rule={{ kind: 'personName', maxLength: 100 }} label={lastNameLabel} value={values.lastName} onChange={change('lastName')} error={fieldErrors.last_name} disabled={busy} />
        <Input id={`edit-phone-${member.id}`} required={false} rule="phone" label={phoneLabel} type="tel" value={values.phone} onChange={change('phone')} error={fieldErrors.phone} disabled={busy} />
      </div>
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
