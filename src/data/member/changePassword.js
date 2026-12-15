// Import the icon used by the change-password screen.
import { MdLockReset } from 'react-icons/md';

// Texts of the change-password screen.
export const changePasswordText = {
  // Tag above the headline.
  tag: 'Account Security',
  // Icon of the tag.
  tagIcon: MdLockReset,
  // Headline and the phrase that is highlighted in gold.
  title: 'Choose a new password.',
  highlight: 'new password.',
  // Supporting sentence when the change is required because a temporary password was used.
  forcedDescription: 'You signed in with a temporary password. Choose a new password of your own to continue to your account.',
  // Supporting sentence when the member chose to change the password.
  voluntaryDescription: 'Enter your current password and choose a new one.',
  // Labels of the three fields.
  oldPasswordLabel: 'Current Password',
  newPasswordLabel: 'New Password',
  confirmPasswordLabel: 'Confirm New Password',
  // Placeholders of the three fields.
  oldPasswordPlaceholder: 'Your current password',
  newPasswordPlaceholder: 'At least 8 characters',
  confirmPasswordPlaceholder: 'Repeat the new password',
  // Label of the checkbox that reveals the passwords.
  showPasswordLabel: 'Show passwords',
  // Labels of the submit button.
  submitLabel: 'Update Password',
  submittingLabel: 'Updating...',
  // Label of the text button that signs the user out.
  signOutLabel: 'Sign out',
  // Message shown when the request fails without a readable reason.
  genericError: 'We could not update your password right now. Please try again.',
  // Link back to the portal of the signed-in account; it is offered when the change is voluntary.
  portalLabel: 'Back to my portal',
  // Link back to the website.
  websiteLabel: 'Back to website',
};
