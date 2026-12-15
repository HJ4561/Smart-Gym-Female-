// Import the number converter shared by the data builders.
import { toNumber } from './buildDashboardModel';

// Placeholder shown wherever the server did not report a value.
const MISSING = '--';

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Read a text field; anything that is not text becomes the given fallback.
const asText = (value, fallback = MISSING) => (typeof value === 'string' && value.trim() ? value.trim() : fallback);
// Read a number; a missing or unreadable value gives null.
const asNumber = (value) => (value === null || value === undefined || value === '' ? null : Number.isFinite(toNumber(value, Number.NaN)) ? toNumber(value) : null);
// Read a list of texts; anything else gives an empty list.
const asTextList = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim()) : []);

// Build the gym-wide sign-in security switches from the security block of the settings answer; booleans default to false and the trusted browser period is a number or null.
export function buildSecurity(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    enabled: source.enabled === true,
    requiredForStaff: source.required_for_staff === true,
    trustDays: asNumber(source.trust_days),
    emailCodes: source.email_codes === true,
  };
}

// Build the settings of the system from the answer of the settings endpoint; every field falls back to a placeholder.
export function buildSettings(raw) {
  const source = isObject(raw) ? raw : {};
  const payments = isObject(source.payments) ? source.payments : {};
  const email = isObject(source.email) ? source.email : {};
  const storage = isObject(source.storage) ? source.storage : {};
  const gym = isObject(source.gym) ? source.gym : {};
  const capacity = isObject(gym.capacity) ? gym.capacity : {};
  const server = isObject(source.server) ? source.server : {};
  const me = isObject(source.me) ? source.me : {};
  const portal = gym.portal_url;
  return {
    payments: {
      provider: asText(payments.provider),
      mode: asText(payments.mode, ''),
      publishableKeySet: payments.publishable_key_set === true,
      webhookSecretSet: payments.webhook_secret_set === true,
      currency: asText(payments.currency),
      vatRate: asNumber(payments.vat_rate_percent),
    },
    email: {
      sending: email.sending === true,
      method: asText(email.method),
      from: asText(email.from),
      contactFormNotifies: asText(email.contact_form_notifies, ''),
    },
    storage: { uploads: asText(storage.uploads), durable: storage.durable === true },
    gym: {
      timeZone: asText(gym.time_zone),
      capacity: { value: asNumber(capacity.value), source: asText(capacity.source, '') },
      portalUrls: typeof portal === 'string' ? asTextList([portal]) : asTextList(portal),
    },
    server: { database: asText(server.database), debug: server.debug === true },
    access: (Array.isArray(source.access) ? source.access : []).filter(isObject).map((entry) => ({ role: asText(entry.role), portal: entry.portal === true, can: asTextList(entry.can), cannot: asTextList(entry.cannot ?? entry.cannot_do) })),
    me: { email: asText(me.email), name: asText(me.name), role: asText(me.role) },
    security: buildSecurity(source.security),
  };
}

// Describe the environment from the settings and the answer of the health endpoint: a debug server is a development one.
export function getEnvironment(settings, health) {
  const version = typeof health?.version === 'string' ? health.version.trim() : '';
  return { name: settings.server.debug ? 'Development' : 'Production', version };
}
