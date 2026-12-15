// Import the HTTP helpers.
import { apiGet, apiPatchForm, apiPatchJson, apiPostJson } from './httpClient';
// Import the builder of the profile update body.
import { buildProfileEditBody } from '../utils/buildProfileEditBody';

// Sign in with an email and a password; the backend stores emails in lower case, so the address is normalised first.
// A trusted browser token is sent only when this browser holds one for the email.
// The answer is returned unchanged: it is either a session or a ticket that asks for a code or for a set-up.
export function loginUser({ email, password, deviceToken }, { signal } = {}) {
  const body = { email: email.trim().toLowerCase(), password };
  if (typeof deviceToken === 'string' && deviceToken) body.device_token = deviceToken;
  return apiPostJson('/auth/login/', body, { signal });
}

// Revoke the refresh token on the server; this is best effort, so it never starts a token refresh of its own.
export function logoutUser(refreshToken, { signal } = {}) {
  return apiPostJson('/auth/logout/', { refresh: refreshToken }, { signal, skipRefresh: true });
}

// Load the user that belongs to the current access token.
export function getCurrentUser({ signal } = {}) {
  return apiGet('/auth/me/', { signal });
}

// Replace the password; the backend clears the forced password change flag on success.
export function changePassword({ oldPassword, newPassword, confirmPassword }, { signal } = {}) {
  return apiPostJson(
    '/auth/change-password/',
    { old_password: oldPassword, new_password: newPassword, new_password_confirm: confirmPassword },
    { signal },
  );
}

// Update the profile of the signed-in user; only the changed fields are sent, as JSON, or as multipart form data when a photo is attached.
// The answer is the whole updated user.
export function updateProfile({ changes, file } = {}, { signal } = {}) {
  // Build either a plain object or form data, depending on whether a photo is attached.
  const body = buildProfileEditBody(changes, file);
  // Form data needs the multipart request helper, which leaves the content type to the browser.
  if (body instanceof FormData) return apiPatchForm('/auth/me/', body, { signal });
  return apiPatchJson('/auth/me/', body, { signal });
}
