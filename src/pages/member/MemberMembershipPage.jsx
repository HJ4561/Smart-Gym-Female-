// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the membership sections.
import CurrentMembershipCard from '../../components/member-membership/CurrentMembershipCard';
import RenewalCard from '../../components/member-membership/RenewalCard';
import FacilityAddonsCard from '../../components/member-membership/FacilityAddonsCard';
// Import the hook and the texts.
import { useMembershipPage } from '../../hooks/useMembershipPage';
import { membershipText } from '../../data/member/membership';
import { t as tr } from '../../i18n/translate';

// Membership page: loads the plan, the plans and the facilities, and assembles the cards only.
export default function MemberMembershipPage() {
  // Load the three answers of the page.
  const page = useMembershipPage();
  const { header } = membershipText;
  const { membership } = page;

  // Render the header, then the cards; a member without a membership sees one card only.
  return (
    <>
      <Seo title={tr("Membership")} noindex />
      <div className="flex flex-col gap-4 sm:gap-5">
        <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} />
        <AsyncState loading={page.loading} error={page.error} onRetry={page.retry} loadingLabel={membershipText.loadingLabel} errorMessage={membershipText.errorMessage}>
          <CurrentMembershipCard membership={membership} />
          {/* Renewal and add-ons need a membership to attach to. */}
          {membership && (
            <>
              <RenewalCard plans={page.plans} currentPlanId={membership.planId} failed={page.plansFailed} onRetry={page.retryPlans} />
              <FacilityAddonsCard items={page.facilities} failed={page.facilitiesFailed} onRetry={page.retryFacilities} />
            </>
          )}
        </AsyncState>
      </div>
    </>
  );
}
