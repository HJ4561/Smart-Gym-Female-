// Import React helpers.
import { useEffect } from 'react';
// Import the API calls, the session helpers and the role helper.
import { getMyMembership } from '../api/memberMembership.api';
import { getPlans } from '../api/plans.api';
import { getSession, updateSession } from '../utils/authSession';
import { buildSessionMember } from '../utils/buildSessionMember';
import { isAdminRole } from '../constants/roles';
import { useAuthSession } from './useAuthSession';

// Find the lowest monthly price among the plans; returns null when no price can be read.
function findStartingPrice(plans) {
  if (!Array.isArray(plans)) return null;
  // Empty or missing prices are skipped, because Number(null) would otherwise count as zero.
  const prices = plans
    .filter((plan) => plan.price_monthly !== null && plan.price_monthly !== undefined && plan.price_monthly !== '')
    .map((plan) => Number(plan.price_monthly))
    .filter((price) => Number.isFinite(price));
  return prices.length ? Math.min(...prices) : null;
}

// Load the real membership and the lowest plan price and write them into session.member.
// A cancelled call writes nothing, and a failure other than "no membership yet" leaves the stored member untouched.
export async function syncMemberProfile({ signal } = {}) {
  // Read the membership and the plans at the same time.
  const [membershipResult, plansResult] = await Promise.allSettled([getMyMembership({ signal }), getPlans({ signal })]);
  // A cancelled sync must not write anything.
  if (signal?.aborted) return;

  let membership = null;
  if (membershipResult.status === 'fulfilled') {
    membership = membershipResult.value;
  } else if (membershipResult.reason?.status !== 404) {
    // Any failure other than "no membership yet" leaves the stored member untouched.
    return;
  }

  const current = getSession();
  if (!current) return;
  // Keep the earlier price when the plans could not be loaded.
  const startingPrice = plansResult.status === 'fulfilled' ? findStartingPrice(plansResult.value) : current.member?.membership?.startingPrice;
  updateSession({ member: buildSessionMember({ user: current.user, membership, startingPrice }) });
}

// Load the real membership and the lowest plan price once when the member layout opens, and keep session.member truthful.
export function useMemberProfileSync() {
  // Only the user id and the role start a sync; the whole session changes too often (every token refresh).
  const session = useAuthSession();
  const userId = session?.user?.id;
  const role = session?.user?.role;

  useEffect(() => {
    // Nothing to load without a session, and administrators have no membership.
    if (userId === undefined || isAdminRole(role)) return undefined;

    // Cancel both requests when the layout unmounts or the user changes.
    const controller = new AbortController();
    syncMemberProfile({ signal: controller.signal });
    return () => controller.abort();
  }, [userId, role]);
}
