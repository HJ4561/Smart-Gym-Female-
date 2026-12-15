// Import the HTTP helper and the model builders.
import { apiGet, apiPatchJson } from './httpClient';
import { buildSecurity, buildSettings } from '../utils/buildSettingsModel';

// Load the settings of the system together with the health answer, which carries the version of the backend.
// The settings are required; a failed health request only leaves the version empty.
export async function getAdminSettings({ signal } = {}) {
  const [raw, health] = await Promise.all([
    apiGet('/admin/settings/', { signal }),
    apiGet('/health/', { signal }).catch((error) => {
      // A cancelled request must stay cancelled.
      if (error?.name === 'AbortError') throw error;
      return null;
    }),
  ]);
  return { settings: buildSettings(raw), health: health && typeof health === 'object' ? health : null };
}

// Ask the health endpoint once and report whether it answered and how long that took; this call never throws.
export async function checkApiHealth({ signal } = {}) {
  const startedAt = performance.now();
  try {
    await apiGet('/health/', { signal });
    return { ok: true, ms: Math.round(performance.now() - startedAt) };
  } catch {
    return { ok: false, ms: 0 };
  }
}

// Change the gym-wide sign-in security switches; only the switches that are given are sent, and the password of the admin always confirms the change.
// The answer is the new security block.
export async function updateSignInSecurity({ twoFactorEnabled, requiredForStaff, password }, { signal } = {}) {
  const body = {};
  if (twoFactorEnabled !== undefined) body.two_factor_enabled = Boolean(twoFactorEnabled);
  if (requiredForStaff !== undefined) body.two_factor_required_for_staff = Boolean(requiredForStaff);
  body.password = password;
  return buildSecurity(await apiPatchJson('/admin/settings/security/', body, { signal }));
}
