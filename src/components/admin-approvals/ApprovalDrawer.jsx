// Import React helpers.
import { useState } from 'react';
// Import shared pieces.
import AsyncState from '../ui/AsyncState';
import Button from '../ui/Button';
import Drawer from '../ui/Drawer';
import FormAlert from '../ui/FormAlert';
import AdminField, { adminTextareaClass } from '../admin-shared/AdminField';
import ApprovalChangeTable from './ApprovalChangeTable';
// Import the API call, the hook, the helpers and the texts.
import { getApprovalDetail } from '../../api/adminApprovals.api';
import { useRefreshableResource } from '../../hooks/useRefreshableResource';
import { buildApprovalPayload } from '../../utils/buildApprovalModel';
import { adminApprovalsText } from '../../data/admin/approvals';

// Review drawer of one request: who sent it, the table of the live and the proposed values, the note and the approve and reject buttons.
// A request that was already decided is shown read-only with its outcome.
// "approvals" is the state of the page; its decide action runs the approval or the rejection.
export default function ApprovalDrawer({ approval, approvals }) {
  // Read the texts of the drawer.
  const { drawer } = adminApprovalsText;
  const waiting = approval.status === 'pending';
  const detail = useRefreshableResource(getApprovalDetail, { id: approval.id, waiting });
  // Values typed into the editable fields and the note to the person.
  const [edits, setEdits] = useState({});
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState('');
  const busy = approvals.busy;
  const rows = detail.data?.rows ?? [];
  const statusLabel = adminApprovalsText.tabs.items.find((tab) => tab.id === approval.status)?.label.toLowerCase() ?? approval.status;

  // Approve with the edited values; the note is optional here.
  const handleApprove = () => {
    setNoteError('');
    approvals.decide({ decision: 'approve', id: approval.id, payload: buildApprovalPayload(rows, edits), note: note.trim() });
  };
  // Reject; a note is required, so the person knows what to fix.
  const handleReject = () => {
    if (note.trim() === '') {
      setNoteError(drawer.noteRequired);
      return;
    }
    setNoteError('');
    approvals.decide({ decision: 'reject', id: approval.id, note: note.trim() });
  };

  // Render the header, the outcome or the form and the footer.
  return (
    <Drawer
      title={approval.summary}
      description={drawer.metaLine(approval.typeLabel, approval.kindLabel, approval.submitterName, approval.createdAt)}
      onClose={approvals.close}
      locked={busy}
      panelClassName="sm:max-w-2xl"
      footer={(close) => (
        <>
          {waiting && (
            <Button type="button" variant="soft" size="sm" className="mr-auto bg-red-50 text-red-700 hover:bg-red-100" disabled={busy} onClick={handleReject}>
              {drawer.reject}
            </Button>
          )}
          <Button type="button" variant="light" size="sm" disabled={busy} onClick={close}>
            {drawer.close}
          </Button>
          {waiting && (
            <Button type="button" size="sm" disabled={busy || !approval.exists} onClick={handleApprove}>
              {busy ? drawer.working : drawer.approve}
            </Button>
          )}
        </>
      )}
    >
      <FormAlert status={approvals.decideError ? 'error' : 'idle'} message={approvals.decideError} />
      {!waiting && (
        <div className="flex flex-col gap-1 rounded-xl bg-alabaster/60 p-3 text-xs">
          <p className="font-semibold capitalize">{drawer.decidedLine(statusLabel, approval.reviewerName, approval.reviewedAt)}</p>
          {approval.reviewNote && <p className="text-muted">{drawer.noteLine(approval.reviewNote)}</p>}
        </div>
      )}
      {waiting && !approval.exists && <FormAlert status="info" message={drawer.goneMessage} />}
      <AsyncState loading={detail.loading} error={detail.error} onRetry={detail.reload} loadingLabel={drawer.loadingLabel} errorMessage={drawer.loadError}>
        <ApprovalChangeTable rows={rows} edits={edits} errors={approvals.decideFieldErrors} disabled={busy} onEdit={(field, value) => setEdits((current) => ({ ...current, [field]: value }))} />
      </AsyncState>
      {waiting && (
        <AdminField id={drawer.noteField.id} label={drawer.noteField.label} error={noteError || approvals.decideFieldErrors.note}>
          <textarea rows={3} value={note} placeholder={drawer.noteField.placeholder} disabled={busy} onChange={(event) => setNote(event.target.value)} className={adminTextareaClass} />
        </AdminField>
      )}
    </Drawer>
  );
}
