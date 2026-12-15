// Import the HTTP helper.
import { apiPostJson } from './httpClient';

// Read the sentence of an answer; anything else gives an empty text.
const toSentence = (raw) => (typeof raw?.detail === 'string' ? raw.detail : '');

// Ask for an email with a link that chooses a new password; the backend stores emails in lower case, so the address is normalised first.
// The sentence of the answer is the same whether or not an account exists for the email.
export async function requestPasswordReset({ email }, { signal } = {}) {
  return toSentence(await apiPostJson('/auth/password/forgot/', { email: email.trim().toLowerCase() }, { signal }));
}

// Choose a new password with the identifier and the token of the emailed link; the sentence of the answer is returned.
export async function resetPassword({ uid, token, newPassword, confirmPassword }, { signal } = {}) {
  return toSentence(
    await apiPostJson('/auth/password/reset/', { uid, token, new_password: newPassword, new_password_confirm: confirmPassword }, { signal }),
  );
}
