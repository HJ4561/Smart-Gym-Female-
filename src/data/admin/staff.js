// Import the icons used by the staff page.
import { MdGroups, MdBadge, MdFlightTakeoff, MdSchedule, MdWarningAmber, MdStars, MdFileDownload, MdPersonAdd, MdWbSunny, MdNightlight, MdDeleteOutline, MdEdit, MdPlayArrow, MdBlock, MdCheckCircleOutline, MdMailOutline, MdLockReset } from 'react-icons/md';

// Texts, icons and options of the staff directory page.
export const adminStaffText = {
  // Header of the page.
  header: {
    title: 'Staff Directory',
    highlight: 'Directory',
    description: 'Your team, their roles and shift hours, and who can sign in.',
    exportLabel: 'Export Roster',
    exportIcon: MdFileDownload,
    exportFileName: 'smartgym-roster.csv',
    exportHeader: ['Name', 'Email', 'Phone', 'Role', 'Department', 'Shift', 'Status'],
    addLabel: 'Add staff member',
    addIcon: MdPersonAdd,
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the staff directory...',
  errorMessage: 'We could not load the staff directory right now.',
  listLoadingLabel: 'Loading the staff...',
  listErrorMessage: 'We could not load the staff list right now.',
  // Five statistic tiles.
  stats: {
    label: 'Staff statistics',
    team: { label: 'Team', icon: MdGroups, suspendedSuffix: 'suspended', caption: 'Active roster headcount' },
    onShift: { label: 'On shift now', icon: MdBadge, caption: 'Working right now' },
    onLeave: { label: 'On leave', icon: MdFlightTakeoff, caption: 'Away from work' },
    hoursNotSet: { label: 'Hours not set', icon: MdSchedule, warningIcon: MdWarningAmber, caption: 'Roster review needed' },
    tenure: { label: 'Avg time with us', icon: MdStars, unit: 'yrs', caption: 'Average tenure' },
  },
  // Role chips; "id" is the role that is sent to the backend, the first chip sends none.
  roles: [
    { id: 'all', label: 'All roles' },
    { id: 'admin', label: 'Admin' },
    { id: 'manager', label: 'Manager' },
    { id: 'trainer', label: 'Trainer' },
    { id: 'nutritionist', label: 'Nutritionist' },
    { id: 'receptionist', label: 'Receptionist' },
    { id: 'shop_manager', label: 'Shop manager' },
  ],
  rolesLabel: 'Filter staff by role',
  roleFilterName: 'Role',
  // Options of the status filter; "value" is sent to the backend, the first option sends none.
  statusFilter: {
    name: 'Status',
    label: 'Filter staff by status',
    options: [
      { value: '', label: 'All' },
      { value: 'active', label: 'Active' },
      { value: 'on_leave', label: 'On leave' },
      { value: 'suspended', label: 'Suspended' },
    ],
  },
  search: { placeholder: 'Search name, email, phone...', label: 'Search staff' },
  // Table of staff; "className" hides a column on smaller screens.
  table: {
    caption: 'Staff',
    columns: [{ label: 'Name & contact' }, { label: 'Role' }, { label: 'Department', className: 'hidden xl:table-cell' }, { label: 'Current shift (AST)' }, { label: 'Status' }, { label: 'Sign-in', className: 'hidden xl:table-cell' }, { label: 'Actions', align: 'right' }],
    youLabel: '(you)',
    hoursNotSetLabel: 'Hours not set',
    editLabel: 'Edit',
    editIcon: MdEdit,
    leaveLabel: 'Leave',
    leaveIcon: MdFlightTakeoff,
    backLabel: 'Back to work',
    backIcon: MdPlayArrow,
    suspendLabel: 'Suspend',
    suspendIcon: MdBlock,
    reinstateLabel: 'Reinstate',
    reinstateIcon: MdCheckCircleOutline,
    signInLabel: 'Send sign-in',
    signInIcon: MdMailOutline,
    resetTwoFactorLabel: 'Reset 2-step',
    resetTwoFactorIcon: MdLockReset,
    deleteLabel: 'Delete',
    deleteIcon: MdDeleteOutline,
    selfHint: 'You cannot change your own role or status.',
    morningIcon: MdWbSunny,
    eveningIcon: MdNightlight,
    dayIcon: MdSchedule,
    // Texts of the admin sign-in column.
    signIn: { lastLabel: 'Last', invitedLabel: 'Invited', noTwoFactorLabel: 'No 2FA yet', emptyValue: '—' },
    emptyMessage: 'No staff members match your search.',
    pageSize: 8,
    paginationLabel: 'Staff pages',
    summaryShowing: 'Showing',
    summaryOf: 'of',
    summarySuffix: 'staff members',
  },
  // Labels and tones of the status pills; a status that is not listed shows its readable text on a neutral pill.
  statuses: {
    active: { label: 'Active', tone: 'success' },
    on_leave: { label: 'On leave', tone: 'danger' },
    off_shift: { label: 'Off shift', tone: 'neutral' },
    suspended: { label: 'Suspended', tone: 'danger' },
  },
  // Question before a staff member is removed from the team.
  deleteStep: {
    question: (member) => `Remove ${member.fullName} from the team? This cannot be undone.`,
    confirm: 'Delete',
  },
  // Question before a staff member is suspended.
  suspendStep: {
    question: (member) => `Suspend ${member.fullName}? They can no longer sign in until they are reinstated.`,
    confirm: 'Suspend',
  },
  // Question before a new temporary password is emailed.
  signInStep: {
    question: (member) => `A new temporary password will be emailed to ${member.email}.`,
    confirm: 'Send sign-in',
  },
  // Question before the 2-step verification of a staff member is reset.
  resetTwoFactorStep: {
    question: (member) => `Reset 2-step verification for ${member.fullName}? She will set it up again at her next sign-in.`,
    confirm: 'Reset 2-step',
  },
  // Texts of the add and edit form.
  form: {
    addTitle: 'Add a staff member',
    addDescription: 'Everyone gets an email to sign in to their own portal (or set a starting password below).',
    editTitle: 'Edit staff member',
    create: 'Add staff member',
    save: 'Save changes',
    emailReadOnlyHint: 'The email of an existing staff member cannot be changed here.',
    emailAddHint: 'If this email already has a member account, it’s moved onto the team.',
    // Line under the role: the portal the member signs in to and what needs an admin's approval.
    roleHints: {
      admin: 'Signs in to this admin portal — full access.',
      manager: 'Signs in to this admin portal — full access.',
      trainer: 'Signs in to the coach portal. Courses and videos need your approval.',
      nutritionist: 'Signs in to the nutritionist portal. Profile changes need your approval.',
      receptionist: 'Signs in to the front desk portal — only the modules you tick below.',
      shop_manager: 'Signs in to the shop portal. Orders directly; products, prices and promo codes need your approval.',
    },
    // Department that the backend sets for each role; it is shown read only.
    roleDepartments: {
      admin: 'Executive',
      manager: 'Executive',
      trainer: 'Coaching',
      nutritionist: 'Clinical',
      receptionist: 'Front desk',
      shop_manager: 'Shop',
    },
    departmentHint: 'Set by the role.',
    departmentEmptyLabel: 'Set by the role',
    // Password controls: the starting password of a new member and the new password of an existing one.
    passwordAddHint: 'Leave empty to email them a temporary password instead. Either way they choose their own password at first sign-in.',
    passwordPlaceholder: 'At least 8 characters, not only numbers',
    resetPasswordLabel: 'Reset password by email',
    // Front desk modules that the admin ticks for a receptionist.
    modules: {
      legend: 'Front desk modules',
      hint: 'They see only the modules you tick. Signup approvals here don’t need your approval.',
      loading: 'Loading the modules...',
      error: 'We could not load the modules right now.',
      empty: 'No modules are available.',
    },
    shiftHint: 'Overnight shifts can end the next morning.',
    deleteLabel: 'Delete',
    phonePrefix: '+966',
    rolePlaceholder: 'Choose a role',
    fields: {
      email: 'Email',
      firstName: 'First name',
      lastName: 'Last name',
      phone: 'Phone',
      role: 'Role',
      department: 'Department',
      password: 'Starting password (optional)',
      newPassword: 'Set a new password (optional)',
      status: 'Status',
      shiftStart: 'Shift starts (gym time)',
      shiftEnd: 'Shift ends',
      joinedAt: 'Started on',
      notes: 'Notes',
    },
    statusOptions: [
      { value: 'active', label: 'Active' },
      { value: 'off_shift', label: 'Off shift' },
      { value: 'on_leave', label: 'On leave' },
      { value: 'suspended', label: 'Suspended' },
    ],
    limits: { name: 60, phone: 20, notes: 500, passwordMin: 8, passwordMax: 128 },
    errors: {
      emailRequired: 'Enter the email address.',
      emailInvalid: 'Enter a valid email address.',
      firstNameRequired: 'Enter the first name.',
      firstNameLong: 'The first name may have at most 60 characters.',
      lastNameRequired: 'Enter the last name.',
      lastNameLong: 'The last name may have at most 60 characters.',
      phoneLong: 'The phone number may have at most 20 characters.',
      phoneInvalid: 'Enter a nine-digit mobile number that starts with 5.',
      roleRequired: 'Choose a role.',
      passwordShort: 'Use at least 8 characters.',
      passwordLong: 'The password may have at most 128 characters.',
      passwordNumeric: 'The password cannot be only numbers.',
      statusInvalid: 'Choose a status.',
      shiftBoth: 'Enter both the start and the end of the shift, or neither.',
      shiftSame: 'The shift cannot end at the same time it starts.',
      joinedInvalid: 'Enter a valid date.',
      joinedFuture: 'The joining date cannot be in the future.',
      notesLong: 'The notes may have at most 500 characters.',
    },
  },
  // Messages shown after actions.
  messages: {
    created: (member) => `${member.fullName} was added to the team.`,
    saved: (member) => `${member.fullName} was saved.`,
    leaveOn: (member) => `${member.fullName} is now on leave.`,
    leaveOff: (member) => `${member.fullName} is back at work.`,
    suspended: (member) => `${member.fullName} is suspended.`,
    reinstated: (member) => `${member.fullName} is reinstated.`,
    signInSent: (sentence) => sentence || 'The sign-in details were emailed.',
    twoFactorReset: (sentence) => sentence || '2-step verification was reset.',
    deleted: (member) => `${member.fullName} was removed from the team.`,
    createdPartial: (member) => `${member.fullName} was added to the team, but the status and notes could not be saved. Edit the member to set them.`,
  },
};

// Format the shift of a member for display and export.
export function formatShift(member) {
  return member.shiftStart && member.shiftEnd ? `${member.shiftStart} - ${member.shiftEnd}` : adminStaffText.table.hoursNotSetLabel;
}
