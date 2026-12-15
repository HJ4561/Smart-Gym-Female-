// Import the router helper that reads the context of the member layout.
import { useOutletContext } from "react-router-dom";
// Import the SEO helper and shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
// Import the dashboard sections.
import DashboardHeader from "../../components/member-dashboard/DashboardHeader";
import MembershipBanner from "../../components/member-dashboard/MembershipBanner";
import MembershipCard from "../../components/member-dashboard/MembershipCard";
import StatsRow from "../../components/member-dashboard/StatsRow";
import FloorScanner from "../../components/member-dashboard/FloorScanner";
import SessionStarter from "../../components/member-dashboard/SessionStarter";
import VitalsSection from "../../components/member-dashboard/VitalsSection";
import DirectivesSection from "../../components/member-dashboard/DirectivesSection";
import InviteFriendCard from "../../components/member-dashboard/InviteFriendCard";
import RecentLogsSection from "../../components/member-dashboard/RecentLogsSection";
// Import hooks and texts.
import { useAuthSession } from "../../hooks/useAuthSession";
import { useMemberDashboard } from "../../hooks/useMemberDashboard";
import { dashboardText } from "../../data/member/dashboard";
import { t as tr } from '../../i18n/translate';

// Member dashboard page: loads the data and assembles the sections only.
export default function MemberDashboardPage() {
  // Read the signed-in member and load the dashboard data.
  const session = useAuthSession();
  const { data, loading, error, reload } = useMemberDashboard();
  const member = session.member;
  // Read the live occupancy shared by the member layout; the page also works without it.
  const facility = useOutletContext()?.facility ?? null;

  // Render the page; the loading and error states are handled by the shared component.
  return (
    <>
      <Seo title={tr("Member Dashboard")} noindex />
      <AsyncState
        loading={loading}
        error={error}
        onRetry={reload}
        loadingLabel={dashboardText.loadingLabel}
        errorMessage={dashboardText.errorMessage}
      >
        {data && (
          <div className="flex flex-col gap-4 sm:gap-5">
            <DashboardHeader
              member={member}
              streak={data.streak}
              facilityOnline={facility?.status === "online"}
              totals={data.totals}
            />
            <MembershipBanner member={member} />
            {/* A running plan shows its time left; the banner above covers members without one. */}
            {member.membership.active && (
              <MembershipCard membership={data.membership} />
            )}
            <StatsRow totals={data.totals} />
            {/* Scanner and session starter share one row on large screens. */}
            <div className="grid gap-2.5 lg:grid-cols-2">
              <FloorScanner />
              <SessionStarter
                activeWorkout={data.activeWorkout}
                onChanged={reload}
              />
            </div>
            <VitalsSection session={data.session} />
            <DirectivesSection
              directives={data.directives}
              nextWorkout={data.nextWorkout}
              facility={facility}
            />
            <InviteFriendCard />
            <RecentLogsSection logs={data.logs} />
          </div>
        )}
      </AsyncState>
    </>
  );
}
