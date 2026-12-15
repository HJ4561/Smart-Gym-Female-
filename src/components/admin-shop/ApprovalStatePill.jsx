// Import shared pieces and texts.
import StatusPill from '../member-shared/StatusPill';
import { shopApprovalText } from '../../data/admin/shopApproval';

// Pill that shows why a shop item is not fully live: it waits for its first approval, it was rejected or a change of it waits.
// An approved item without a waiting change shows nothing.
export default function ApprovalStatePill({ item }) {
  // Pick the state to show.
  const state = item.approvalStatus === 'pending' ? shopApprovalText.pending : item.approvalStatus === 'rejected' ? shopApprovalText.rejected : item.pendingChanges > 0 ? shopApprovalText.changeWaiting : null;
  if (!state) return null;
  // Render the pill.
  return <StatusPill tone={state.tone}>{state.label}</StatusPill>;
}
