// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the dashboard sections.
import CoachStatTiles from '../../components/coach-dashboard/CoachStatTiles';
import NextSessionsCard from '../../components/coach-dashboard/NextSessionsCard';
import ClassesTodayCard from '../../components/coach-dashboard/ClassesTodayCard';
import NewStudentsCard from '../../components/coach-dashboard/NewStudentsCard';
import EarningsCard from '../../components/coach-dashboard/EarningsCard';
// Import the hook, texts and constants.
import { useCoachDashboard } from '../../hooks/useCoachDashboard';
import { coachDashboardText } from '../../data/coach/dashboard';
import { COACH_ROUTES } from '../../constants/routes';
import { t as tr } from '../../i18n/translate';
import ClockCard from '../../components/staff-clock/ClockCard';

// Overview of the coach: six number tiles, the next sessions, today's classes, the new students and the earnings of the last 30 days; the page only reads.
export default function CoachDashboardPage() {
  // Read the texts of the header and the states.
  const { header, loadingLabel, errorMessage } = coachDashboardText;
  // Load the dashboard.
  const { data, loading, error, reload } = useCoachDashboard();
  // The description follows the booking switch of the coach and stays empty until the dashboard is loaded.
  const description = data ? (data.profile.accepting ? header.acceptingDescription : header.notAcceptingDescription) : '';

  // Render the header at once, then the sections once the dashboard is loaded.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Dashboard")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={description} titleId="coach-dashboard-title">
        <Button to={`${COACH_ROUTES.COURSES}?new=1`} size="sm">
          {header.newCourseLabel}
        </Button>
      </MemberPageHeader>
      <ClockCard />
      <AsyncState loading={loading} error={error} onRetry={reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {data && (
          <>
            <CoachStatTiles stats={data.profile.stats} earned={data.profile.stats.earnings30d || data.earnings.last30.total} />
            <div className="grid items-stretch gap-2.5 lg:grid-cols-2">
              <NextSessionsCard sessions={data.sessions} />
              <ClassesTodayCard classes={data.classesToday} />
              <NewStudentsCard students={data.recentStudents} />
              <EarningsCard earnings={data.earnings.last30} />
            </div>
          </>
        )}
      </AsyncState>
    </div>
  );
}
