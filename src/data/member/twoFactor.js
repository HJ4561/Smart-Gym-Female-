// Import the icons used by the 2-step verification screens.
import { MdSecurity, MdLock, MdMail, MdQrCode2, MdContentCopy, MdFileDownload, MdCheck } from 'react-icons/md';

// Build the plural form of a unit for a count.
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

// Texts, icons and options of every 2-step verification screen: the sign-in steps, the account panel, the dialogs and the backup codes.
export const twoFactorText = {
  // The two ways of receiving a code; the key is the method name that the backend uses.
  methods: {
    totp: { label: 'Authenticator app', hint: 'Use an app such as Google Authenticator', icon: MdQrCode2 },
    email: { label: 'Email code', hint: 'We email you a code each time', icon: MdMail },
  },
  // Label of the group of method choices.
  methodGroupLabel: 'Method',
  // Hint of the email choice when the account has no usable email address.
  emailUnavailableHint: 'Email is not available for this account.',
  // Sentence shown when a request fails without a readable reason.
  genericError: 'The request could not be completed.',
  // Sentence shown when the sign-in ticket is no longer valid and the backend gave no reason.
  ticketExpiredMessage: 'Your sign-in expired. Please sign in again.',
  // Label of the busy state of buttons that wait for an answer.
  workingLabel: 'Please wait...',

  // Steps of the sign-in card.
  signIn: {
    // Step that asks for a code.
    code: {
      fallbackDescription: 'Enter the code to finish signing in.',
      fieldLabel: 'Verification code',
      placeholder: '6-digit code or backup code',
      rememberLabel: 'Remember this browser',
      submitLabel: 'Verify',
      submittingLabel: 'Verifying...',
      resendLabel: 'Email me a new code',
      resentFallback: 'A new code is on its way.',
      backupLeft: (count) => `${plural(count, 'backup code')} left`,
      fieldIcon: MdLock,
    },
    // Step that asks which method a forced set-up uses.
    setupMethod: {
      fallbackDescription: 'Your account needs 2-step verification. Choose how you want to receive your codes.',
      continueLabel: 'Continue',
      continuingLabel: 'Please wait...',
    },
    // Step that confirms a forced set-up with the first code.
    setupCode: {
      fallbackDescription: 'Enter the first code to finish the set-up.',
      fieldLabel: '6-digit code',
      placeholder: '6-digit code',
      emailSent: (hint) => (hint ? `We emailed a code to ${hint}.` : 'We emailed you a code.'),
      resendLabel: 'Email me a new code',
      resentFallback: 'A new code is on its way.',
      rememberLabel: 'Remember this browser',
      submitLabel: 'Confirm',
      submittingLabel: 'Confirming...',
      fieldIcon: MdLock,
    },
    // Link that leaves a step and returns to the email and password.
    backLabel: 'Back to sign in',
  },

  // Authenticator app set-up: the QR code and the secret key.
  authenticator: {
    qrLabel: 'QR code for your authenticator app',
    hint: 'Scan the QR code with your app, or type the key by hand.',
    keyLabel: 'Secret key',
    copyKeyLabel: 'Copy key',
    copiedLabel: 'Copied',
    copyIcon: MdContentCopy,
    copiedIcon: MdCheck,
  },

  // Backup codes: the list, the copy and download buttons and the confirmation.
  backupCodes: {
    description: 'Each code works once if you lose access to your app or email. They are shown only now.',
    listLabel: 'Backup codes',
    copyLabel: 'Copy codes',
    copiedLabel: 'Copied',
    copyIcon: MdContentCopy,
    copiedIcon: MdCheck,
    downloadLabel: 'Download',
    downloadIcon: MdFileDownload,
    fileName: 'smartgym-backup-codes.txt',
    confirmLabel: 'I have saved my backup codes',
    continueLabel: 'Continue',
    oldCodesNotice: 'Your old codes no longer work.',
  },

  // Card of the signed-in account that shows the status and the actions.
  panel: {
    eyebrow: 'Account security',
    title: '2-step verification',
    icon: MdSecurity,
    loadingLabel: 'Loading your security settings...',
    errorMessage: 'We could not load your security settings right now.',
    rows: { status: 'Status', method: 'Method', backupCodes: 'Backup codes left', trustedBrowsers: 'Trusted browsers' },
    statusOn: 'On',
    statusOff: 'Off',
    turnOnLabel: 'Turn on',
    switchLabel: 'Switch method',
    newCodesLabel: 'New backup codes',
    turnOffLabel: 'Turn off',
    requiredNote: 'Your role must keep 2-step verification on.',
    gymOffNote: '2-step verification is switched off for the gym right now.',
    trusted: {
      title: 'Trusted browsers',
      forgetLabel: 'Forget',
      forgetAllLabel: 'Forget all',
      unnamedLabel: 'Browser',
      addedLabel: 'Added',
      lastUsedLabel: 'Last used',
      expiresLabel: 'Expires',
      neverLabel: '--',
    },
  },

  // Dialogs of the account panel.
  dialogs: {
    turnOnTitle: 'Turn on 2-step verification',
    switchTitle: 'Switch method',
    turnOffTitle: 'Turn off 2-step verification',
    newCodesTitle: 'New backup codes',
    passwordLabel: 'Your password',
    passwordPlaceholder: 'Your password',
    sixDigitLabel: '6-digit code',
    sixDigitPlaceholder: '6-digit code',
    codeOrBackupLabel: 'Code or backup code',
    codeOrBackupPlaceholder: '6-digit code or backup code',
    continueLabel: 'Continue',
    confirmLabel: 'Confirm',
    emailCodeLabel: 'Email me a code',
    emailNewCodeLabel: 'Email me a new code',
    codeSentFallback: 'A code is on its way.',
    emailSent: (hint) => (hint ? `We emailed a code to ${hint}.` : 'We emailed you a code.'),
    turnOffAction: 'Turn off 2-step verification',
    createCodesLabel: 'Create new codes',
    doneLabel: 'Done',
    cancelLabel: 'Cancel',
  },
};
