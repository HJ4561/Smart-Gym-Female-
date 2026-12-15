// Import the HTTP helpers and the model builders.
import { apiGet, apiPostJson } from './httpClient';
import { buildSignInOutcome } from '../utils/buildSignInOutcome';
import { buildEnrollment, buildTwoFactorStatus } from '../utils/buildTwoFactorModel';

// Base path of the 2-step verification endpoints.
const BASE = '/auth/2fa';

// Read the sentence of an answer; anything else gives an empty text.
const toSentence = (raw) => (typeof raw?.detail === 'string' ? raw.detail : '');

// Finish a sign-in that needs a code with a 6-digit code or a backup code; the answer is a sign-in outcome.
// The remember flag is sent only when it is given.
export async function verifySignInCode({ ticket, code, rememberDevice }, { signal } = {}) {
  const body = { ticket, code };
  if (rememberDevice !== undefined) body.remember_device = Boolean(rememberDevice);
  return buildSignInOutcome(await apiPostJson(`${BASE}/verify/`, body, { signal }));
}

// Email a new code for a sign-in ticket; the result is the sentence of the answer.
export async function resendSignInCode({ ticket }, { signal } = {}) {
  return toSentence(await apiPostJson(`${BASE}/resend/`, { ticket }, { signal }));
}

// Choose the method of a forced set-up during sign-in; the answer holds the secret or the masked email address.
export async function chooseSetupMethod({ ticket, method }, { signal } = {}) {
  return buildEnrollment(await apiPostJson(`${BASE}/setup/method/`, { ticket, method }, { signal }));
}

// Confirm a forced set-up with the first code; the answer is a sign-in outcome that carries the backup codes.
export async function confirmSetup({ ticket, code, rememberDevice }, { signal } = {}) {
  const body = { ticket, code };
  if (rememberDevice !== undefined) body.remember_device = Boolean(rememberDevice);
  return buildSignInOutcome(await apiPostJson(`${BASE}/setup/confirm/`, body, { signal }));
}

// Load the 2-step verification status of the signed-in account.
export async function getTwoFactorStatus({ signal } = {}) {
  return buildTwoFactorStatus(await apiGet(`${BASE}/`, { signal }));
}

// Start turning 2-step verification on, or switching its method, after confirming the password.
export async function startTwoFactorEnable({ password, method }, { signal } = {}) {
  return buildEnrollment(await apiPostJson(`${BASE}/enable/`, { password, method }, { signal }));
}

// Finish turning 2-step verification on with the first code; the answer is the status and the new backup codes.
export async function confirmTwoFactorEnable({ ticket, code }, { signal } = {}) {
  return buildTwoFactorStatus(await apiPostJson(`${BASE}/enable/`, { ticket, code }, { signal }));
}

// Email a code to the signed-in account; used before turning off or renewing backup codes when the method is email.
export async function sendTwoFactorCode({ signal } = {}) {
  return toSentence(await apiPostJson(`${BASE}/send-code/`, undefined, { signal }));
}

// Turn 2-step verification off with the password and a current code or a backup code; the answer is the new status.
export async function disableTwoFactor({ password, code }, { signal } = {}) {
  return buildTwoFactorStatus(await apiPostJson(`${BASE}/disable/`, { password, code }, { signal }));
}

// Replace the backup codes with a fresh list; the answer is the status with the new codes.
export async function renewBackupCodes({ code }, { signal } = {}) {
  return buildTwoFactorStatus(await apiPostJson(`${BASE}/backup-codes/`, { code }, { signal }));
}

// Forget one trusted browser when an identifier is given, or all of them when it is not; the answer is the new status.
export async function forgetTrustedDevices({ id } = {}, { signal } = {}) {
  const body = id === undefined || id === null || id === '' ? undefined : { id };
  return buildTwoFactorStatus(await apiPostJson(`${BASE}/devices/forget/`, body, { signal }));
}
