// Import the icons used by the sign-in page.
import { MdLock } from 'react-icons/md';

// Texts of the shared sign-in page.
export const memberLoginText = {
  // Tag above the headline.
  tag: 'SMARTGYM Account',
  // Icon of the tag.
  tagIcon: MdLock,
  // Headline and the phrase that is highlighted in gold.
  title: 'Welcome back.',
  highlight: 'back.',
  // Supporting sentence under the headline.
  description: 'Sign in with your SMARTGYM email and password to open your dashboard.',
  // Labels of the submit button.
  submitLabel: 'Sign In',
  submittingLabel: 'Signing in...',
  // Label of the checkbox that reveals the password.
  showPasswordLabel: 'Show password',
  // Message shown when the sign-in request fails.
  genericError: 'We could not sign you in right now. Please check your details and try again.',
  // Tier label shown next to the avatar until the real plan name is loaded or when the member has no plan.
  defaultTierLabel: 'Member',
  // Link to the signup for visitors without an account.
  joinPrompt: 'New to SMARTGYM?',
  joinLabel: 'Join now',
  // Link back to the public website.
  websiteLabel: 'Back to website',
  // Link to the page that asks for a password reset email.
  forgotPasswordLabel: 'Forgot password?',
  // Headlines of the steps after the email and password; the first two steps use the headline and the description above.
  steps: {
    code: { title: 'Enter your code.', highlight: 'code.' },
    setupMethod: { title: 'Secure your account.', highlight: 'account.' },
    setupCode: { title: 'Secure your account.', highlight: 'account.' },
    backupCodes: { title: 'Save your backup codes.', highlight: 'backup codes.' },
  },
};
