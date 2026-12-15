// Import the HTTP helper.
import { apiGet } from './httpClient';

// Load the referral code of the signed-in member with the reward and the numbers of friends and earnings.
// The answer is returned as the backend sent it; the model builder reads it safely. Staff accounts are refused with a 403.
export function getMyReferral({ signal } = {}) {
  return apiGet('/members/referral/', { signal });
}
