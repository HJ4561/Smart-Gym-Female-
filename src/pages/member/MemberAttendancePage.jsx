// Import shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import MemberPageHeader from "../../components/member-shared/MemberPageHeader";
// Import the attendance sections.
import AttendanceStats from "../../components/member-attendance/AttendanceStats";
import AttendanceHeatmap from "../../components/member-attendance/AttendanceHeatmap";
import HourlyLoadChart from "../../components/member-attendance/HourlyLoadChart";
import AchievementsSection from "../../components/member-attendance/AchievementsSection";
import CheckInLedger from "../../components/member-attendance/CheckInLedger";
import TopZones from "../../components/member-attendance/TopZones";
// Import hooks, texts, helpers and constants.
import { useAttendance } from "../../hooks/useAttendance";
import { useAttendanceCheckOut } from "../../hooks/useAttendanceCheckOut";
import { attendanceText } from "../../data/member/attendance";
import { formatClock } from "../../utils/buildAttendanceModel";
import { MEMBER_ROUTES } from "../../constants/routes";
import { t as tr } from '../../i18n/translate';

// Shared look of the pill in the header.
const pillClass =
  "inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider shadow-card";

// Attendance page: loads the data and assembles the sections only.
export default function MemberAttendancePage() {
  // Load the attendance data and own the check-out button; both reload the data after a change.
  const { data, loading, error, reload } = useAttendance();
  const checkOut = useAttendanceCheckOut({ onDone: reload });
  const { header } = attendanceText;
  const CheckOutIcon = header.checkOutIcon;
  const openVisit = data?.openVisit ?? null;

  // Render the header with the state of the visit, then the sections.
  return (
    <>
      <Seo title={tr("Attendance")} noindex />
      <div className="flex flex-col gap-4 sm:gap-5">
        <MemberPageHeader
          title={header.title}
          highlight={header.highlight}
          description={header.description}
        >
          {data && (
            <div className="flex flex-wrap items-center gap-2">
              {openVisit ? (
                <>
                  <span className={pillClass}>
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-emerald-500"
                    />
                    {header.inGymPrefix} {formatClock(openVisit.checkInTime)}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    disabled={checkOut.busy}
                    onClick={() => checkOut.checkOut(openVisit.id)}
                    icon={
                      checkOut.busy ? (
                        <Spinner className="size-3.5" />
                      ) : (
                        <CheckOutIcon aria-hidden="true" />
                      )
                    }
                  >
                    {checkOut.busy
                      ? header.checkingOutLabel
                      : header.checkOutLabel}
                  </Button>
                </>
              ) : (
                <>
                  <span className={pillClass}>
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-gold"
                    />
                    {header.gateHint}
                  </span>
                  <Button to={MEMBER_ROUTES.PROFILE} size="sm" variant="soft">
                    {header.passLabel}
                  </Button>
                </>
              )}
            </div>
          )}
        </MemberPageHeader>
        {checkOut.error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-2.5 text-[11px] font-semibold text-red-700"
          >
            {checkOut.error}
          </p>
        )}
        <AsyncState
          loading={loading}
          error={error}
          onRetry={reload}
          loadingLabel={attendanceText.loadingLabel}
          errorMessage={attendanceText.errorMessage}
        >
          {data && (
            <>
              <AttendanceStats stats={data.stats} />
              <div className="grid items-stretch gap-2.5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
                <AttendanceHeatmap />
                <HourlyLoadChart hourly={data.hourly} />
              </div>
              <AchievementsSection
                milestones={data.milestones}
                onClaimed={reload}
              />
              <CheckInLedger />
              <TopZones zones={data.zones} />
            </>
          )}
        </AsyncState>
      </div>
    </>
  );
}
