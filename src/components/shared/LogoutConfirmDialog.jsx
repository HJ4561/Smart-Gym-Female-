// Import the shared confirmation dialog and the texts.
import ConfirmDialog from './ConfirmDialog';
import { logoutConfirmText } from '../../data/logoutConfirm';

// Confirmation dialog shown before a sign out; nothing happens until the person presses the confirm button.
export default function LogoutConfirmDialog({ open, onConfirm, onCancel }) {
  // Read the texts of the dialog.
  const { title, question, note, cancelLabel, confirmLabel } = logoutConfirmText;

  // Render the shared dialog with the sign out texts.
  return <ConfirmDialog open={open} title={title} question={question} note={note} cancelLabel={cancelLabel} confirmLabel={confirmLabel} onConfirm={onConfirm} onCancel={onCancel} />;
}
