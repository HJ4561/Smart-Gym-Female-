// Import shared pieces.
import Modal from '../ui/Modal';
import Button from '../ui/Button';

// Generic confirmation dialog: a question, an optional note and a Cancel and a Confirm button; nothing happens before Confirm is pressed.
// It renders nothing while "open" is false, and "busy" locks the dialog while the confirmed request runs.
export default function ConfirmDialog({ open, title, question, note, confirmLabel, cancelLabel, busy = false, onConfirm, onCancel }) {
  // Keep the dialog out of the page while it is closed.
  if (!open) return null;

  // Render the question and the two buttons inside the shared modal.
  return (
    <Modal title={title} description={question} size="sm" locked={busy} onClose={onCancel}>
      {note && <p className="text-xs text-muted">{note}</p>}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="soft" size="sm" disabled={busy} onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button type="button" variant="dark" size="sm" disabled={busy} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
