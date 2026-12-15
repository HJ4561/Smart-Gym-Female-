// Import the icons used by the registrations page.
import { MdHourglassTop, MdVerified, MdCheckCircleOutline, MdBlock, MdToday, MdPendingActions, MdCheck, MdDoneAll, MdClose, MdSearch, MdInfoOutline, MdBadge, MdReceiptLong } from 'react-icons/md';

// Texts, icons and options of the member registrations page.
export const adminRegistrationsText = {
  // Header of the page.
  header: {
    title: 'Member Registrations',
    highlight: 'Registrations',
    description: 'Review and approve signups from the website.',
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the registrations...',
  errorMessage: 'We could not load the registrations right now.',
  // Six statistic tiles.
  stats: {
    label: 'Registration statistics',
    pending: { label: 'Pending', icon: MdHourglassTop, caption: 'Requires review' },
    paid: { label: 'Paid', icon: MdVerified, caption: 'Ready to activate' },
    approved: { label: 'Approved', icon: MdCheckCircleOutline, caption: 'Processed' },
    rejected: { label: 'Rejected', icon: MdBlock, caption: 'Declined signups' },
    todayTotal: { label: 'Today total', icon: MdToday, caption: 'Today' },
    todayPending: { label: 'Today pending', icon: MdPendingActions, caption: 'Awaiting decision' },
  },
  // Status chips; "id" is the status that is sent to the backend.
  filters: [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'payment_confirmed', label: 'Paid' },
    { id: 'approved', label: 'Approved' },
    { id: 'rejected', label: 'Rejected' },
  ],
  filtersLabel: 'Filter registrations by status',
  filterName: 'Status',
  search: { icon: MdSearch, placeholder: 'Search Iqama / name / email / phone...', label: 'Search registrations' },
  // Buttons that approve several registrations at once; the second press confirms.
  batch: {
    todayLabel: 'Approve today',
    todayIcon: MdCheck,
    allLabel: 'Approve all',
    allIcon: MdDoneAll,
    // Dialog that asks before several signups are approved at once.
    dialog: {
      title: 'Approve paid signups?',
      todayQuestion: 'Approve every paid signup of today?',
      allQuestion: 'Approve every paid signup?',
      note: 'Each approved signup creates a membership. This cannot be undone in bulk.',
      confirmLabel: 'Yes, approve',
      cancelLabel: 'Cancel',
    },
  },
  // Labels and tones of the status pills shown for decided signups and unknown statuses.
  statuses: {
    approved: { label: 'Approved', tone: 'success' },
    rejected: { label: 'Rejected', tone: 'danger' },
  },
  // Labels and tones of the payment pills.
  payments: {
    paid: { label: 'Paid', tone: 'success' },
    unpaid: { label: 'Unpaid', tone: 'warning' },
  },
  // Table of registrations.
  table: {
    columns: [{ label: 'Member' }, { label: 'Iqama' }, { label: 'Contact' }, { label: 'Plan' }, { label: 'Payment' }, { label: 'Actions', align: 'right' }],
    currency: 'SAR',
    missing: '--',
    noPlan: 'No plan',
    approveLabel: 'Approve',
    approveIcon: MdCheck,
    rejectLabel: 'Reject',
    rejectIcon: MdClose,
    detailsLabel: 'Details',
    detailsIcon: MdBadge,
    waitingLabel: 'Waiting for payment',
    receiptLabel: 'Receipt',
    receiptIcon: MdReceiptLong,
    emptyMessage: 'No registrations match your search.',
    paginationLabel: 'Registration pages',
    caption: 'Registrations',
    summary: { showing: 'Showing', to: 'to', of: 'of', suffix: 'registrations' },
    pageSize: 8,
  },
  // Panel with the payment details of one signup.
  details: {
    loading: 'Loading the details...',
    error: 'The details could not be loaded.',
    retry: 'Retry',
    title: 'Payment details',
    labels: { address: 'Address', age: 'Age', gender: 'Gender', paymentId: 'Moyasar payment id', amount: 'Payment amount', paymentStatus: 'Payment status' },
    photoAlt: 'Photo of the applicant',
  },
  // Form that rejects a signup.
  reject: {
    title: 'Reject this signup',
    reason: 'Reason (optional)',
    maxReason: 200,
    reasonError: 'Keep the reason under 200 characters.',
    refund: 'Refund the payment',
    submit: 'Reject signup',
    working: 'Working...',
    cancel: 'Cancel',
  },
  // Note under the table.
  note: { icon: MdInfoOutline, text: 'A payment can also be checked in the Moyasar dashboard before approving.' },
  // Messages shown after actions.
  messages: {
    approved: (registration) => `${registration.fullName} was approved and the membership was created.`,
    rejected: (registration, refunded) => `${registration.fullName} was rejected.${refunded ? ' The payment was refunded.' : ''}`,
    bulk: (approved, failed) => `${approved} approved, ${failed} failed.`,
    bulkNone: (onlyToday) => (onlyToday ? 'There are no paid signups of today waiting for approval.' : 'There are no paid signups waiting for approval.'),
    error: 'The action could not be completed. Please try again.',
  },
};
