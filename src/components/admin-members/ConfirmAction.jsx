// Import shared pieces.
import Button from '../ui/Button';
// Import texts.
import { adminMembersText } from '../../data/admin/members';

// Question with a Confirm and a Cancel button, used for unfreeze, reset password, deactivate and reactivate; nothing is sent before Confirm is pressed.
export default function ConfirmAction({ kind, member, busy, onConfirm, onCancel }) {
  // Read the texts of the panel.
  const { questions, confirm, cancel, working } = adminMembersText.panel;

  // Render the question and the two buttons.
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-xs font-semibold">{questions[kind](member.fullName)}</p>
      <div className="flex items-center gap-2">
        <Button type="button" size="sm" disabled={busy} onClick={onConfirm}>
          {busy ? working : confirm}
        </Button>
        <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
          {cancel}
        </Button>
      </div>
    </div>
  );
}
