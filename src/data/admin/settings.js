// Import the icons used by the settings page.
import { MdMonitorHeart, MdPayments, MdMailOutline, MdBusiness, MdAccountCircle, MdAccessTime, MdOpenInNew, MdLockReset, MdGroups, MdCheck, MdClose, MdAdminPanelSettings, MdVerifiedUser, MdSecurity } from 'react-icons/md';
// Import the admin route constants.
import { ADMIN_ROUTES } from '../../constants/routes';

// Texts, icons and options of the system settings page.
export const adminSettingsText = {
  // Header of the page.
  header: {
    title: 'Settings',
    highlight: 'Settings',
    description: 'Server settings shown here for reading only.',
    environmentLabel: 'Environment',
    healthLabel: 'Check health',
    checkingLabel: 'Checking...',
    healthIcon: MdMonitorHeart,
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the settings...',
  errorMessage: 'We could not load the settings right now.',
  // Value shown wherever the server did not report one.
  missing: '--',
  // Payments card.
  payments: {
    eyebrow: 'Online payments',
    title: 'Payments',
    icon: MdPayments,
    rows: { provider: 'Provider', mode: 'Mode', publishableKey: 'Checkout key', webhookSecret: 'Webhook secret', currency: 'Currency', vat: 'VAT rate' },
    modes: { test: { label: 'Test mode - no real money', tone: 'warning' }, live: { label: 'Live - settling', tone: 'success' } },
    keySet: 'Configured',
    keyMissing: 'Missing',
  },
  // Email card.
  email: {
    eyebrow: 'Transactional email',
    title: 'Email',
    icon: MdMailOutline,
    rows: { sending: 'Outbound sending', method: 'Method', from: 'From', notifies: 'Contact form routing' },
    sendingOn: 'Sending',
    nobodyNotified: 'Nobody (messages wait in Website Inbox)',
    sendingOff: 'Not sending',
  },
  // Gym card.
  gym: {
    eyebrow: 'Core parameters',
    title: 'Gym',
    icon: MdBusiness,
    badge: 'Core parameters',
    rows: { timezone: 'Time zone', capacity: 'Floor capacity', portal: 'Member portal', uploads: 'Uploads', database: 'Database' },
    timezoneIcon: MdAccessTime,
    capacityUnit: 'guests',
    portalIcon: MdOpenInNew,
    durable: 'Durable',
    notDurable: 'Not durable',
    debugOn: 'Debug mode on',
  },
  // Account card with the inline password change.
  account: {
    eyebrow: 'Signed-in account',
    title: 'Account',
    icon: MdAccountCircle,
    badge: 'Active session',
    rows: { name: 'Name', email: 'Email', role: 'Role' },
    changePasswordLabel: 'Change password',
    changePasswordIcon: MdLockReset,
    closeLabel: 'Close',
    manageStaffLabel: 'Manage staff',
    manageStaffIcon: MdGroups,
    manageStaffTo: ADMIN_ROUTES.STAFF,
    passwordChanged: 'Your password was changed.',
  },
  // Card with the 2-step verification of the signed-in staff member.
  twoFactor: {
    eyebrow: 'Your account',
    title: 'Your 2-step verification',
    icon: MdVerifiedUser,
  },
  // Card with the gym-wide sign-in security switches.
  signInSecurity: {
    eyebrow: 'Gym-wide',
    title: 'Sign-in security',
    icon: MdSecurity,
    switches: {
      enabled: { label: 'Offer 2-step verification', description: 'Off = everyone signs in with email and password only. People keep their setup for when it\'s back on.' },
      requiredForStaff: { label: 'Require it for staff', description: 'On = admins, managers and coaches must set it up at sign-in. Off = optional for everyone.' },
    },
    rows: { trustDays: 'Trusted browser period', emailCodes: 'Email codes' },
    days: (count) => `${count} ${count === 1 ? 'day' : 'days'}`,
    emailAvailable: 'Available',
    emailNotAvailable: 'Not available',
    passwordLabel: 'Confirm with your password',
    passwordPlaceholder: 'Your password',
    saveLabel: 'Save changes',
    savingLabel: 'Saving...',
    cancelLabel: 'Cancel',
    saved: 'Sign-in security was updated.',
    readOnlyNote: 'Only an admin can change sign-in security.',
  },
  // Access matrix: one card per role with what the role can do.
  roles: {
    eyebrow: 'Access control',
    title: 'Role access',
    note: 'Enforced by the server API',
    icon: MdAdminPanelSettings,
    adminSignIn: 'Admin sign-in',
    noAdmin: 'No admin',
    canIcon: MdCheck,
    cannotIcon: MdClose,
    empty: 'No roles were reported by the server.',
  },
  // Messages shown after the health check.
  messages: {
    healthy: (ms) => `The API answered in ${ms} ms.`,
    unhealthy: 'The API did not answer.',
  },
};
