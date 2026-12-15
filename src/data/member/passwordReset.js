// Import the icons used by the password reset pages.
import { MdLock, MdMailOutline, MdArrowForward } from 'react-icons/md';

// Texts of the forgot-password and reset-password pages.
export const passwordResetText = {
  // Tag above the headline, shared by both pages.
  tag: 'SMARTGYM Account',
  tagIcon: MdLock,
  // Link that returns to the sign-in page.
  backLabel: 'Back to sign in',
  // Page that asks for a reset link.
  forgot: {
    title: 'Forgot your password?',
    highlight: 'password?',
    description: 'Enter your email and we will send you a link to choose a new one.',
    emailLabel: 'Email address',
    emailPlaceholder: 'ayesha@example.com',
    emailIcon: MdMailOutline,
    submitLabel: 'Send reset link',
    submittingLabel: 'Sending...',
    submitIcon: MdArrowForward,
    sentFallback: 'If an account exists for this email, a reset link is on its way. Check your inbox (and spam folder).',
    genericError: 'We could not send the reset link right now. Please try again.',
  },
  // Page that chooses a new password from the emailed link.
  reset: {
    title: 'Choose a new password.',
    highlight: 'password.',
    description: 'Use at least 8 characters with a letter and a number.',
    newPasswordLabel: 'New password',
    newPasswordPlaceholder: 'At least 8 characters',
    confirmPasswordLabel: 'Repeat new password',
    confirmPasswordPlaceholder: 'Repeat the new password',
    showPasswordLabel: 'Show password',
    submitLabel: 'Save new password',
    submittingLabel: 'Saving...',
    submitIcon: MdArrowForward,
    goToSignInLabel: 'Go to sign in',
    invalidLinkMessage: 'This reset link is not valid.',
    requestNewLinkLabel: 'Request a new link',
    successFallback: 'Password changed. You can sign in now.',
    genericError: 'We could not save your new password right now. Please try again.',
  },
};
