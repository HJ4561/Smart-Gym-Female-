// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Read a text field; anything that is not text becomes an empty text.
const asText = (value) => (typeof value === 'string' ? value.trim() : '');
// Read a list of texts; anything else gives an empty list and entries that are not text are dropped.
const asTextList = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim()) : []);
// Read a count; anything that is not a finite number becomes zero.
const asCount = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : 0);

// Build one trusted browser; entries without an identifier are skipped by the caller.
function buildTrustedDevice(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    id: source.id,
    label: asText(source.label),
    createdAt: asText(source.created_at),
    lastUsedAt: asText(source.last_used_at),
    expiresAt: asText(source.expires_at),
  };
}

// Build the 2-step verification status of the signed-in account from the answer of the backend; it never throws.
// Some answers also carry the backup codes, which are shown only once and are empty otherwise.
export function buildTwoFactorStatus(raw) {
  const source = isObject(raw) ? raw : {};
  const method = asText(source.method);
  return {
    enabled: source.enabled === true,
    method: method === 'totp' || method === 'email' ? method : '',
    required: source.required === true,
    gymEnabled: source.gym_enabled === true,
    trustedDevices: (Array.isArray(source.trusted_devices) ? source.trusted_devices : [])
      .map(buildTrustedDevice)
      .filter((device) => typeof device.id === 'string' || typeof device.id === 'number'),
    backupCodesLeft: asCount(source.backup_codes_left),
    emailAvailable: source.email_available === true,
    emailHint: asText(source.email_hint),
    confirmedAt: asText(source.confirmed_at),
    backupCodes: asTextList(source.backup_codes),
  };
}

// Build the answer of a call that starts a set-up: the ticket, the chosen method and the data the person needs to finish it; it never throws.
// An authenticator app gets a secret and a link for the QR code, an email method gets the masked address that the code was sent to.
export function buildEnrollment(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    ticket: asText(source.ticket),
    method: asText(source.method),
    secret: asText(source.secret),
    otpauthUri: asText(source.otpauth_uri),
    emailHint: asText(source.email_hint),
    detail: asText(source.detail),
  };
}
