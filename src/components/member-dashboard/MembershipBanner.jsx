// Import shared pieces.
import Button from '../ui/Button';
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import { MdArrowForward } from 'react-icons/md';
// Import texts, helpers and constants.
import { dashboardText } from '../../data/member/dashboard';
import { formatPrice } from '../../utils/formatPrice';
import { MEMBER_ROUTES, ROUTES } from '../../constants/routes';

// Banner that invites a member without a running plan to choose one; members with an active plan do not see it.
// A member who already has a pass number has a membership that is not running, so the button opens the member Membership page to renew; everyone else opens the public plans.
export default function MembershipBanner({ member }) {
  // Nothing is shown when the member already has an active plan.
  if (member.membership.active) return null;
  // Read the texts and the icon of the banner.
  const { icon: Icon, title, descriptionPrefix, descriptionSuffix, actionLabel, renewLabel } = dashboardText.banner;
  const hasMembership = Boolean(member.passId);
  const { currency, startingPrice } = member.membership;

  // Render the message and the call to action.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-2.5">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-cream text-lg text-gold-dark">
            <Icon />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold sm:text-sm">
              {/* The pass id is empty until the membership is loaded, so only filled parts are joined. */}
              {[title, member.passId].filter(Boolean).join(' ')}.
            </p>
            <p className="mt-0.5 text-[11px] text-muted sm:text-xs">
              {descriptionPrefix} {currency} {formatPrice(startingPrice)}
              {descriptionSuffix}
            </p>
          </div>
        </div>
        <Button to={hasMembership ? MEMBER_ROUTES.MEMBERSHIP : ROUTES.MEMBERSHIP} size="sm" icon={<MdArrowForward aria-hidden="true" />} className="w-full sm:w-auto">
          {hasMembership ? renewLabel : actionLabel}
        </Button>
      </PanelCard>
    </Reveal>
  );
}
