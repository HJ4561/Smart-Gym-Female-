// Import the HTTP helper and the other calls the profile is built from.
import { apiGet } from './httpClient';
import { getMyMembership } from './memberMembership.api';
// Import the session reader and the model builder.
import { getSession } from '../utils/authSession';
import { buildProfileModel } from '../utils/buildProfileModel';

// Load the membership; a member without a plan gets a 404, which is a valid state for a profile and becomes null.
async function loadMembership(signal) {
  try {
    return await getMyMembership({ signal });
  } catch (error) {
    if (error?.status === 404) return null;
    throw error;
  }
}

// Load the profile of the signed-in member: membership, workout statistics, personal records and body scans.
// Any failure other than a missing membership rejects, so the page can show its error state.
export async function getMemberProfile({ signal } = {}) {
  const user = getSession()?.user ?? null;
  const [membership, stats, prs, scans] = await Promise.all([
    loadMembership(signal),
    apiGet('/workouts/stats/', { signal }),
    apiGet('/workouts/prs/', { signal }),
    apiGet('/nutrition/dexa/', { signal }),
  ]);
  return buildProfileModel({ user, membership, stats, prs, scans });
}
