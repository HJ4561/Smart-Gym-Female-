// Labels and tones of the approval state of a shop item (product, category or promo code).
export const shopApprovalText = {
  // A new item that waits for the first approval, an item that was rejected and a live item with a change that waits.
  pending: { label: 'Waiting approval', tone: 'warning' },
  rejected: { label: 'Rejected', tone: 'danger' },
  changeWaiting: { label: 'Change waiting', tone: 'warning' },
};
