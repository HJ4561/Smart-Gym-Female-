// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
// Import texts.
import { adminMembersText } from '../../data/admin/members';

// Form that sends an in-app message to a member.
export default function MessageForm({ member, busy, fieldErrors, onSubmit, onCancel }) {
  // Read the texts and the limits of the form.
  const { forms, panel } = adminMembersText;
  const { title: titleLabel, message: messageLabel, submit, maxTitle, maxMessage, titleError, messageError } = forms.message;
  // Values typed in the fields and the messages of failed local checks.
  const [values, setValues] = useState({ title: '', message: '' });
  const [errors, setErrors] = useState({});

  // Change one field and clear its message.
  const change = (field) => (event) => {
    setErrors((current) => ({ ...current, [field]: '' }));
    setValues((current) => ({ ...current, [field]: event.target.value }));
  };

  // Check both fields and hand the values over when they are valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const title = values.title.trim();
    const message = values.message.trim();
    const found = {};
    if (!title || title.length > maxTitle) found.title = titleError;
    if (!message || message.length > maxMessage) found.message = messageError;
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit({ title, message });
  };

  // Render the fields and the buttons.
  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5">
      <Input id={`message-title-${member.id}`} rule={{ kind: 'title', maxLength: forms.message.maxTitle }} label={titleLabel} value={values.title} onChange={change('title')} error={errors.title || fieldErrors.title} disabled={busy} />
      <Textarea id={`message-body-${member.id}`} rule={{ kind: 'multiline', maxLength: forms.message.maxMessage }} label={messageLabel} value={values.message} onChange={change('message')} error={errors.message || fieldErrors.message} disabled={busy} />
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
