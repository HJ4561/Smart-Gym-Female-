// Import the icons used by the members page.
import { MdAdd, MdSearch, MdChecklist, MdMoreVert, MdUpdate, MdAcUnit, MdPlayArrow, MdMailOutline, MdLockReset, MdEdit, MdFolderOpen, MdBlock, MdCheckCircleOutline, MdFileDownload, MdVerifiedUser, MdDeleteOutline } from 'react-icons/md';
// Import the admin route constants.
import { ADMIN_ROUTES } from '../../constants/routes';

// Build the plural form of a unit for a count.
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

// Texts, icons and options of the members page and of the member actions shared with the lookup desk.
export const adminMembersText = {
  // Header of the page; the pills follow the statistics once they are loaded.
  header: {
    totalSuffix: 'members',
    newSuffix: 'new this month',
    title: 'Members',
    description: 'Search members by name, email, phone or Iqama.',
    addLabel: 'Add New Member',
    addIcon: MdAdd,
    addTo: ADMIN_ROUTES.REGISTRATIONS,
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the members...',
  errorMessage: 'We could not load the members right now.',
  // Status chips; "id" is the status that is sent to the backend (the chip "all" sends none).
  filters: [
    { id: 'all', label: 'All' },
    { id: 'active', label: 'Active' },
    { id: 'expiring', label: 'Expiring' },
    { id: 'expired', label: 'Expired' },
    { id: 'frozen', label: 'Frozen' },
    { id: 'none', label: 'No plan' },
    { id: 'inactive', label: 'Deactivated' },
  ],
  filtersLabel: 'Filter members by status',
  filterName: 'Status',
  // Labels and tones of the status pills; any other status is shown as readable neutral text.
  statuses: {
    active: { label: 'Active', tone: 'success' },
    expiring: { label: 'Expiring', tone: 'warning' },
    expired: { label: 'Expired', tone: 'danger' },
    frozen: { label: 'Frozen', tone: 'neutral' },
    none: { label: 'No membership', tone: 'muted' },
    inactive: { label: 'Deactivated', tone: 'muted' },
  },
  // Search box.
  search: { icon: MdSearch, placeholder: 'Search name, email, phone, Iqama...', label: 'Search members' },
  // Button above the table that opens the actions for the selected members.
  bulk: {
    label: 'Bulk actions',
    icon: MdChecklist,
    menuLabel: 'Bulk actions for the selected members',
    selectedSuffix: 'selected',
    actions: [
      { id: 'message', label: 'Message', icon: MdMailOutline },
      { id: 'freeze', label: 'Freeze', icon: MdAcUnit },
      { id: 'export', label: 'Export CSV', icon: MdFileDownload },
    ],
  },
  // Export of the selected rows; the file is built in the browser.
  export: { fileName: 'smartgym-members.csv', header: ['Name', 'Email', 'Phone', 'Iqama', 'Plan', 'Status', 'Expiry date'] },
  // Form of a bulk action.
  bulkForm: {
    message: { title: 'Message the selected members', submit: 'Send message' },
    freeze: { title: 'Freeze the selected memberships', submit: 'Freeze memberships' },
    selectedSuffix: 'selected',
  },
  // Table of members.
  table: {
    columns: ['Member', 'Iqama', 'Plan', 'Expires', 'Status', 'Actions'],
    selectAllLabel: 'Select all members on this page',
    selectRowLabel: 'Select',
    noPlanLabel: 'No plan',
    missing: '--',
    emptyMessage: 'No members match your search.',
    caption: 'Members',
    actionsLabel: 'Actions for',
    actionsIcon: MdMoreVert,
    fileLabel: 'File',
    fileIcon: MdFolderOpen,
    pageSize: 20,
  },
  // Pagination below the table.
  pagination: { label: 'Member pages', showing: 'Showing', of: 'of', members: 'members' },
  // Entries of the row menu; "kind" is the action that the entry opens.
  menu: {
    extend: { label: 'Extend membership', icon: MdUpdate },
    freeze: { label: 'Freeze membership', icon: MdAcUnit },
    unfreeze: { label: 'Unfreeze membership', icon: MdPlayArrow },
    message: { label: 'Send message', icon: MdMailOutline },
    reset_password: { label: 'Reset password', icon: MdLockReset },
    reset_2fa: { label: 'Reset 2-step verification', icon: MdVerifiedUser },
    edit: { label: 'Edit details', icon: MdEdit },
    file: { label: 'Member file', icon: MdFolderOpen },
    deactivate: { label: 'Deactivate', icon: MdBlock },
    reactivate: { label: 'Reactivate', icon: MdCheckCircleOutline },
    delete: { label: 'Delete member', icon: MdDeleteOutline, danger: true },
  },
  // Panel that opens under a row.
  panel: {
    cancel: 'Cancel',
    confirm: 'Confirm',
    working: 'Working...',
    titles: {
      extend: 'Extend membership',
      freeze: 'Freeze membership',
      message: 'Send an in-app message',
      edit: 'Edit details',
      unfreeze: 'Unfreeze membership',
      reset_password: 'Reset password',
      reset_2fa: 'Reset 2-step verification',
      deactivate: 'Deactivate member',
      reactivate: 'Reactivate member',
      delete: 'Delete member',
    },
    questions: {
      unfreeze: (name) => `Unfreeze the membership of ${name}?`,
      reset_password: (name) => `Request a password reset for ${name}?`,
      reset_2fa: (name) => `Reset 2-step verification for ${name}?`,
      deactivate: (name) => `Deactivate ${name}? She will not be able to sign in.`,
      reactivate: (name) => `Reactivate ${name}?`,
    },
  },
  // Labels, limits and validation texts of the forms.
  forms: {
    extend: {
      months: 'Months (1 to 24)',
      payment: 'Payment method',
      amount: 'Amount (SAR)',
      note: 'Note (optional)',
      submit: 'Extend membership',
      payments: [
        { value: 'cash', label: 'Cash' },
        { value: 'card_terminal', label: 'Card terminal' },
        { value: 'complimentary', label: 'Complimentary' },
      ],
      defaultMonths: '1',
      minMonths: 1,
      maxMonths: 24,
      maxNote: 200,
      monthsError: 'Enter a whole number of months from 1 to 24.',
      amountError: 'Enter an amount greater than 0.',
      noteError: 'Keep the note under 200 characters.',
    },
    freeze: {
      days: 'Days (1 to 90)',
      submit: 'Freeze membership',
      defaultDays: '14',
      minDays: 1,
      maxDays: 90,
      daysError: 'Enter a whole number of days from 1 to 90.',
    },
    message: {
      title: 'Title',
      message: 'Message',
      submit: 'Send message',
      maxTitle: 80,
      maxMessage: 500,
      titleError: 'Enter a title of up to 80 characters.',
      messageError: 'Enter a message of up to 500 characters.',
    },
    // Delete form: the member must type the word before the button works.
    delete: {
      explanation: (name) => `Delete ${name}? A member who never paid is removed completely. A member with payments, invoices or orders is signed out, her account is closed and her personal details are erased; the payments and invoices stay for tax records without her details.`,
      confirmWord: 'DELETE',
      inputLabel: 'Type DELETE to confirm',
      submit: 'Delete member',
      mismatchError: 'Type DELETE exactly as shown to confirm.',
    },
    edit: {
      firstName: 'First name',
      lastName: 'Last name',
      phone: 'Phone',
      submit: 'Save details',
      firstNameError: 'Enter a first name.',
    },
  },
  // Member file panel.
  file: {
    loading: 'Loading the member file...',
    error: 'The member file could not be loaded.',
    retry: 'Retry',
    profile: 'Profile',
    facilities: 'Facilities',
    payments: 'Recent payments',
    visits: 'Recent visits',
    currency: 'SAR',
    labels: { email: 'Email', phone: 'Phone', iqama: 'Iqama', pass: 'Pass', plan: 'Plan', status: 'Status', expires: 'Expires', timeLeft: 'Time left', active: 'Account', created: 'Joined', visits: 'Visits' },
    // Wording of the facility access, the visit lines and the link to the reception desk.
    facilityUntil: 'until',
    inGym: 'in the gym',
    leftAt: 'left',
    noVisits: 'No visits yet.',
    lookupLink: 'Open in Member Lookup (check in)',
    accountActive: 'Active',
    accountDeactivated: 'Deactivated',
  },
  // Messages shown after actions; every success text says what happened in plain words.
  notices: {
    extend: ({ member, values }) => `Membership extended by ${plural(Number(values.months), 'month')} for ${member.fullName}.`,
    freeze: ({ values }) => `Membership frozen for ${plural(Number(values.days), 'day')}.`,
    unfreeze: ({ member }) => `Membership unfrozen for ${member.fullName}.`,
    message: () => 'Message sent.',
    reset_password: ({ member }) => `Password reset requested for ${member.fullName}.`,
    reset_2fa: ({ member }) => `2-step verification was reset for ${member.fullName}.`,
    deactivate: ({ member }) => `${member.fullName} was deactivated.`,
    reactivate: ({ member }) => `${member.fullName} was reactivated.`,
    edit: ({ member }) => `Details saved for ${member.fullName}.`,
    // The sentence of the backend says whether the member was removed or erased; a fallback covers an answer without it.
    delete: ({ member, result }) => result?.detail || `${member.fullName} was deleted.`,
    bulkDone: 'The bulk action finished.',
    exported: (count) => `${plural(count, 'member')} exported.`,
  },
};
