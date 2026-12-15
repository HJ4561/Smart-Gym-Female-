// Import the texts that hold the fallback tier label.
import { memberLoginText } from '../data/member/login';

// Currency of every price: the backend charges in Saudi riyals.
const CURRENCY = 'SAR';
// Membership states that count as a running plan.
const RUNNING_STATUSES = ['active', 'expiring'];

// Build the member object used by the member layout and pages from the backend user and, when known, the membership and the lowest plan price.
export function buildSessionMember({ user, membership, startingPrice } = {}) {
  // The full name is the display name; the email is the fallback.
  const fullName = user.full_name || user.email;
  // The first name is shown in greetings; the first word of the display name is the fallback.
  const firstName = user.first_name || fullName.split(/\s+/)[0];
  // A plan is running when its status says so and it is not frozen.
  const active = Boolean(membership) && RUNNING_STATUSES.includes(membership.status) && membership.is_frozen === false;

  return {
    id: user.id,
    fullName,
    firstName,
    // Email is kept because the profile export reads it from the member object.
    email: user.email,
    // Address of the profile photo; null makes the interface show initials.
    photoUrl: user.avatar || null,
    // Identifier printed on the access pass; empty until the membership is loaded.
    passId: membership?.pass_id || '',
    // Name of the plan shown next to the avatar.
    tierLabel: membership?.plan?.display_name || memberLoginText.defaultTierLabel,
    membership: {
      active,
      currency: CURRENCY,
      // Lowest monthly price advertised to members without a plan.
      startingPrice: typeof startingPrice === 'number' && Number.isFinite(startingPrice) ? startingPrice : null,
    },
  };
}
