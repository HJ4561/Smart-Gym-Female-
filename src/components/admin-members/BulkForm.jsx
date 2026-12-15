// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
// Import texts.
import { adminMembersText } from '../../data/admin/members';

// Form of a bulk action for the selected members: a title and a message, or a number of days to freeze.
export default function BulkForm({ kind, selectedCount, busy, error, fieldErrors, onSubmit, onCancel }) {
  // Read the texts and the limits of the form.
  const { bulkForm, forms, panel } = adminMembersText;
  const text = bulkForm[kind];
  const { maxTitle, maxMessage, titleError, messageError } = forms.message;
  const { days: daysLabel, defaultDays, minDays, maxDays, daysError } = forms.freeze;
  // Values typed in the fields and the messages of failed local checks.
  const [values, setValues] = useState({ title: '', message: '', days: defaultDays });
  const [errors, setErrors] = useState({});

  // Change one field and clear its message.
  const change = (field) => (event) => {
    setErrors((current) => ({ ...current, [field]: '' }));
    setValues((current) => ({ ...current, [field]: event.target.value }));
  };

  // Check the fields of the chosen action and hand the values over when they are valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const found = {};
    if (kind === 'message') {
      if (!values.title.trim() || values.title.trim().length > maxTitle) found.title = titleError;
      if (!values.message.trim() || values.message.trim().length > maxMessage) found.message = messageError;
    } else {
      const days = Number(values.days);
      if (values.days.trim() === '' || !Number.isInteger(days) || days < minDays || days > maxDays) found.days = daysError;
    }
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit(kind === 'message' ? { title: values.title.trim(), message: values.message.trim() } : { days: Number(values.days) });
  };

  // Render the dialog with the refusal, the fields and the buttons.
  return (
    <Modal title={text.title} description={`${selectedCount} ${bulkForm.selectedSuffix}`} size="md" onClose={onCancel} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5">
        {kind === 'message' ? (
          <>
            <Input id="bulk-title" rule={{ kind: 'title', maxLength: maxTitle }} label={forms.message.title} value={values.title} onChange={change('title')} error={errors.title || fieldErrors.title} disabled={busy} />
            <Textarea id="bulk-message" rule={{ kind: 'multiline', maxLength: maxMessage }} label={forms.message.message} value={values.message} onChange={change('message')} error={errors.message || fieldErrors.message} disabled={busy} />
          </>
        ) : (
          <Input id="bulk-days" label={daysLabel} rule={{ kind: 'integer', maxLength: 3, min: minDays, max: maxDays }} value={values.days} onChange={change('days')} error={errors.days || fieldErrors.days || fieldErrors.duration_days} disabled={busy} className="sm:max-w-xs" />
        )}
        <div className="flex items-center gap-2">
          <Button type="submit" size="sm" disabled={busy}>
            {busy ? panel.working : text.submit}
          </Button>
          <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
            {panel.cancel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
