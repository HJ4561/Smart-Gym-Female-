// Import shared pieces.
import Modal from '../ui/Modal';
import FormAlert from '../ui/FormAlert';
import ExtendForm from './ExtendForm';
import FreezeForm from './FreezeForm';
import MessageForm from './MessageForm';
import EditMemberForm from './EditMemberForm';
import ConfirmAction from './ConfirmAction';
import DeleteMemberForm from './DeleteMemberForm';
// Import texts.
import { adminMembersText } from '../../data/admin/members';

// Actions that only ask for a confirmation.
const CONFIRM_KINDS = ['unfreeze', 'reset_password', 'reset_2fa', 'deactivate', 'reactivate'];

// Dialog that holds the form of the open action and shows the refusal of the backend; it stays open after a refusal.
export default function MemberActionPanel({ member, kind, busyKind, error, fieldErrors, onRun, onCancel }) {
  // Read the title of the panel.
  const title = adminMembersText.panel.titles[kind];
  // One request runs at a time, so every control is locked while one runs.
  const busy = busyKind !== '';
  // Shared properties of every form.
  const shared = { member, busy, fieldErrors, onCancel };

  // Render the dialog with the refusal and the form of the open action.
  return (
    <Modal title={title} description={member.fullName} size="md" onClose={onCancel} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      {kind === 'extend' && <ExtendForm {...shared} onSubmit={(values) => onRun('extend', values)} />}
      {kind === 'freeze' && <FreezeForm {...shared} onSubmit={(values) => onRun('freeze', values)} />}
      {kind === 'message' && <MessageForm {...shared} onSubmit={(values) => onRun('message', values)} />}
      {kind === 'edit' && <EditMemberForm {...shared} onSubmit={(values) => onRun('edit', values)} />}
      {kind === 'delete' && <DeleteMemberForm {...shared} onSubmit={() => onRun('delete', {})} />}
      {CONFIRM_KINDS.includes(kind) && <ConfirmAction kind={kind} member={member} busy={busy} onConfirm={() => onRun(kind, {})} onCancel={onCancel} />}
    </Modal>
  );
}
