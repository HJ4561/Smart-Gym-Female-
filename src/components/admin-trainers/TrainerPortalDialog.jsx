// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts.
import { adminTrainersText } from '../../data/admin/trainers';

// Small dialog that opens the coach portal sign-in of a trainer or resets it.
// The password is optional: left empty, the backend creates one and emails it, so the screen never learns a generated password.
export default function TrainerPortalDialog({ trainer, busy, error, onSubmit, onCancel }) {
  // Read the texts of the dialog.
  const { portal } = adminTrainersText;
  // The typed password; it is never stored anywhere else.
  const [password, setPassword] = useState('');

  // Send the request with the typed password, or without one.
  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(password.trim() === '' ? '' : password);
  };

  // Render the note, the password field and the buttons.
  return (
    <Modal title={portal.title(trainer)} onClose={onCancel} locked={busy} size="md">
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5">
        <p className="text-[11px] text-muted">{portal.note}</p>
        <AdminField id="trainer-portal-password" rule="newPassword" label={portal.passwordLabel} maxLength={portal.maxPasswordLength}>
          <input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} disabled={busy} className={adminControlClass} />
        </AdminField>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" size="sm" disabled={busy}>
            {portal.send}
          </Button>
          <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
            {portal.cancel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
