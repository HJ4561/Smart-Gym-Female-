// Import the HTTP helpers.
import { apiGet, apiPostForm, apiPostJson } from './httpClient';

// Create a membership signup; the body is multipart because it carries the live selfie.
export function registerMember(formData, { signal } = {}) {
  return apiPostForm('/public/register/', formData, { signal });
}

// Read the signup and payment status of a registration; the response contains no personal data.
export function getRegistrationStatus(registrationId, { signal } = {}) {
  return apiGet(`/public/register/${registrationId}/status/`, { signal });
}

// Link a Moyasar payment to the signup so it is recorded even if the member never returns from 3-D Secure.
export function attachPayment(registrationId, paymentId, { signal } = {}) {
  return apiPostJson(`/public/register/${registrationId}/payment/attach/`, { payment_id: paymentId }, { signal });
}

// Ask whether a referral code is valid; a valid code answers with the first name of the member who shared it.
export function checkReferralCode(code, { signal } = {}) {
  return apiGet('/public/referral/', { query: { code }, signal });
}
