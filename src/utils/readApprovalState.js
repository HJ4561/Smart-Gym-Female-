// Read the sentence the backend adds to an answer when a change was sent to an administrator instead of being applied; the result is an empty text when there is none.
export function readApprovalNotice(raw) {
  return raw && typeof raw === 'object' && typeof raw.detail === 'string' ? raw.detail.trim() : '';
}

// Read the approval facts that the backend adds to a product, a category or a promo code.
// "approvalStatus" is "approved", "pending" or "rejected"; "pendingChanges" counts the changes of a live item that wait for an administrator and "pendingIds" lists their request ids.
// "notice" is the sentence the backend adds when a change was sent to an administrator.
export function readApprovalState(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const status = typeof source.approval_status === 'string' ? source.approval_status.trim().toLowerCase() : '';
  const pending = Array.isArray(source.pending) ? source.pending : [];
  return {
    approvalStatus: status === 'pending' || status === 'rejected' ? status : 'approved',
    pendingChanges: pending.length,
    pendingIds: pending.map((entry) => entry?.id).filter((id) => id !== undefined && id !== null),
    notice: readApprovalNotice(source),
  };
}
