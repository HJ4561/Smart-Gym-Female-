// Import shared pieces.
import Button from '../ui/Button';
// Import texts.
import { adminSharedText } from '../../data/admin/adminShared';

// Question with a Confirm and a Cancel button; nothing is sent before Confirm is pressed.
// The optional "error" shows the sentence of a refusal and the children are an extra button such as "Hide product instead".
export default function ConfirmStep({ question, confirmLabel, cancelLabel, busy = false, error = '', onConfirm, onCancel, children }) {
  // Read the default labels of the buttons.
  const { confirm, cancel, working } = adminSharedText.actions;

  // Render the question, the refusal sentence and the buttons.
  return (
    <div className="flex flex-col gap-2.5 rounded-xl bg-gold-soft/50 p-3">
      <p className="text-xs font-semibold">{question}</p>
      {error && (
        <p role="alert" className="text-[11px] font-medium text-red-700">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" disabled={busy} onClick={onConfirm}>
          {busy ? working : (confirmLabel ?? confirm)}
        </Button>
        <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
          {cancelLabel ?? cancel}
        </Button>
        {children}
      </div>
    </div>
  );
}
