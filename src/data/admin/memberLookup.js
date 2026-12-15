// Import the icons used by the member lookup page.
import { MdFace, MdBadge, MdSearch, MdMailOutline, MdPhoneIphone, MdPin, MdCalendarToday, MdContentCopy, MdWorkspacePremium, MdVerified, MdWarningAmber, MdBlock, MdPlayArrow, MdLogout, MdCheck, MdEventAvailable, MdCalendarMonth, MdPauseCircleOutline, MdPlayCircleOutline, MdChat, MdLockReset, MdPrint, MdPersonSearch, MdHowToReg, MdPersonOff, MdQrCodeScanner, MdClear, MdVerifiedUser } from 'react-icons/md';
// Import the admin route constants.
import { ADMIN_ROUTES } from '../../constants/routes';

// Prefix that every scanned member pass starts with.
export const PASS_PREFIX = 'SGPASS:';

// Texts, icons and options of the member lookup page.
export const adminMemberLookupText = {
  // Header of the page.
  header: {
    title: 'Member lookup',
    highlight: 'lookup',
    description: 'Enter an Iqama number or scan a pass to check a member in.',
  },
  // Lookup form.
  form: {
    label: 'Find a member',
    inputLabel: 'Iqama number or scanned pass',
    placeholder: 'Iqama number or scanned pass',
    inputIcon: MdBadge,
    lookupLabel: 'Lookup',
    lookupIcon: MdSearch,
    recentLabel: 'Recent inquiries:',
    emptyError: 'Enter an Iqama number or scan a member pass.',
    scanLabel: 'Scan pass',
    scanIcon: MdQrCodeScanner,
    clearLabel: 'Clear',
    clearIcon: MdClear,
    // Camera view that reads the QR code of a member pass.
    scanner: {
      title: 'Scan the member pass',
      description: 'Hold the QR code of the pass inside the frame.',
      startingLabel: 'Starting the camera...',
      closeLabel: 'Close camera',
      errors: {
        unsupported: 'This browser cannot open the camera. Type the Iqama number instead.',
        denied: 'Camera access is blocked. Allow the camera in the browser settings and try again.',
        failed: 'The camera could not be started. Please try again.',
        notPass: 'This code is not a member pass. Hold the QR code of the pass inside the frame.',
      },
    },
  },
  // States of the result area.
  states: {
    hint: 'Type an Iqama number or scan a member pass to start.',
    hintIcon: MdPersonSearch,
    loading: 'Looking up the member...',
    notFoundTitle: 'No member found',
    notFoundText: 'No member owns this Iqama number or pass. Check the digits or scan the pass again.',
    notFoundIcon: MdPersonSearch,
    pendingTitle: 'Signup not approved yet',
    pendingText: 'This person has signed up but the signup has not been approved, so there is no membership yet.',
    pendingNamed: (name) => `${name} has signed up but the signup has not been approved, so there is no membership yet.`,
    pendingIcon: MdHowToReg,
    pendingLinkLabel: 'Open registrations',
    pendingTo: ADMIN_ROUTES.REGISTRATIONS,
    errorText: 'The lookup could not be completed. Please try again.',
  },
  // Labels and tones of the membership status pill.
  statuses: {
    active: { label: 'Active', tone: 'success' },
    expiring: { label: 'Expiring', tone: 'warning' },
    expired: { label: 'Expired', tone: 'danger' },
    frozen: { label: 'Frozen', tone: 'neutral' },
    invalid: { label: 'Not valid', tone: 'danger' },
    none: { label: 'No membership', tone: 'muted' },
  },
  // Profile block on the left of the result.
  profile: {
    verifiedLabel: 'Access granted',
    verifiedIcon: MdCheck,
    planIcon: MdWorkspacePremium,
    noPlan: 'No plan',
    missing: '--',
    email: { label: 'Email address', icon: MdMailOutline },
    phone: { label: 'Mobile phone', icon: MdPhoneIphone },
    iqama: { label: 'Iqama national ID', icon: MdPin, copyLabel: 'Copy Iqama number', copyIcon: MdContentCopy },
    joined: { label: 'Join date', icon: MdCalendarToday },
    cycle: { label: 'Membership expiry & cycle', expiresPrefix: 'Expires', frozenPrefix: 'Frozen until', icon: MdEventAvailable },
    facilitiesLabel: 'Facilities',
  },
  // Access banner; every state has its own wording.
  access: {
    active: { granted: true, tone: 'success', icon: MdVerified, title: 'Membership verified - Access granted', detail: () => 'The membership is valid for entry.' },
    expiring: {
      granted: true,
      tone: 'warning',
      icon: MdWarningAmber,
      title: 'Membership expiring - Access granted',
      detail: (days) => (days === 0 ? 'The membership ends today. Offer an extension at the desk.' : `The membership ends in ${days} ${days === 1 ? 'day' : 'days'}. Offer an extension at the desk.`),
    },
    frozen: { granted: false, tone: 'neutral', icon: MdPauseCircleOutline, title: 'Membership frozen - Access denied', detail: () => 'The membership is on hold. Unfreeze it to allow entry.' },
    expired: { granted: false, tone: 'danger', icon: MdBlock, title: 'Membership expired - Access denied', detail: () => 'The membership has ended. Extend it to allow entry.' },
    invalid: { granted: false, tone: 'danger', icon: MdBlock, title: 'Membership not valid for entry - Access denied', detail: () => 'The system does not accept this membership for entry.' },
    none: { granted: false, tone: 'danger', icon: MdPersonOff, title: 'No membership - Access denied', detail: () => 'This member has no membership.' },
  },
  // Check-in card.
  timer: {
    label: 'Check-in',
    idleStatus: 'Ready for check-in',
    blockedStatus: 'Check-in unavailable',
    runningStatus: 'Session in progress',
    endedStatus: (minutes) => `Session ended - ${minutes} min`,
    checkedInAt: 'Checked in at',
    limitLabel: 'Session limit',
    expectedLabel: 'Expected check-out',
    checkInLabel: 'Check in',
    checkInIcon: MdPlayArrow,
    checkingInLabel: 'Checking in...',
    checkOutLabel: 'Check out',
    checkOutIcon: MdLogout,
    checkingOutLabel: 'Checking out...',
    clockLabel: 'Session time',
  },
  // First-visit check: the desk confirms the Iqama card and the face before the first entry of a member.
  firstVisit: {
    label: 'First visit check',
    icon: MdVerifiedUser,
    description: 'This member has not checked in before. Look at the Iqama card and at the face, then tick both to unlock the check-in.',
    iqamaLabel: 'I have seen their Iqama card',
    iqamaIcon: MdBadge,
    faceLabel: 'Their face matches the photo',
    faceIcon: MdFace,
    needTicks: 'Tick both checks to start the session.',
    failed: 'The identity check could not be saved. Please try again.',
  },
  // Three tiles under the check-in card.

  figures: {
    label: 'Membership figures',
    plan: { label: 'Plan' },
    expires: { label: 'Expires' },
    pass: { label: 'Pass id' },
  },
  // Quick actions of the desk.
  actions: {
    label: 'Member actions',
    extend: { label: 'Extend membership', icon: MdCalendarMonth },
    freeze: { label: 'Freeze membership', icon: MdPauseCircleOutline },
    unfreeze: { label: 'Unfreeze membership', icon: MdPlayCircleOutline },
    message: { label: 'Message member', icon: MdChat },
    resetPassword: { label: 'Reset password', icon: MdLockReset },
    print: { label: 'Print receipt / pass', icon: MdPrint },
  },
  // Messages shown after actions.
  messages: {
    copied: 'The Iqama number was copied.',
    copyFailed: 'The Iqama number could not be copied. Select it and copy it by hand.',
    checkedIn: (name) => `${name} was checked in.`,
    error: 'The request could not be completed. Please try again.',
  },
};
