// Import the router link and the shared pieces.
import { Link } from 'react-router-dom';
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the dashboard sections.
import DashboardToolbar from '../../components/admin-dashboard/DashboardToolbar';
import TopStatsRow from '../../components/admin-dashboard/TopStatsRow';
import SummaryTilesRow from '../../components/admin-dashboard/SummaryTilesRow';
import CheckInsChart from '../../components/admin-dashboard/CheckInsChart';
import RevenueBreakdownCard from '../../components/admin-dashboard/RevenueBreakdownCard';
import BusyZones from '../../components/admin-dashboard/BusyZones';
import RecentEvents from '../../components/admin-dashboard/RecentEvents';
import FacilityLoadCard from '../../components/admin-dashboard/FacilityLoadCard';
import SectionUnavailable from '../../components/admin-dashboard/SectionUnavailable';
// Import the hook and texts.
import { useAdminDashboard } from '../../hooks/useAdminDashboard';
import { adminDashboardText } from '../../data/admin/dashboard';
import { ADMIN_ROUTES } from '../../constants/routes';
import { t as tr } from '../../i18n/translate';
import ClockCard from '../../components/staff-clock/ClockCard';

// Executive overview: live figures, check-ins per hour, revenue, busy zones, recent events and facility load.
export default function AdminDashboardPage() {
  // Read the texts of the header and the sections.
  const { header, loadingLabel, errorMessage, zones, events, facility } = adminDashboardText;
  // Load the dashboard, the selected period and the actions.
  const { data, loading, error, reload, refresh, period, setPeriod, exportEvents } = useAdminDashboard();

  // Render the header and the toolbar at once, then the sections once the data is loaded.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Dashboard")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-dashboard-title">
        {/* The number of people inside is hidden when the heatmap could not be loaded. */}
        {typeof data?.activeNow === 'number' && (
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider shadow-card">
            <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
            {data.activeNow} {header.insideSuffix}
          </p>
        )}
        {/* Link to the membership health report. */}
        <Link to={ADMIN_ROUTES.INSIGHTS} className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gold-deep transition-colors hover:text-charcoal">
          {header.insightsLabel}
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </MemberPageHeader>
      <ClockCard />
      {/* The toolbar stays on screen while the sections below load, so the period can always be changed. */}
      <DashboardToolbar updatedAt={data?.updatedAt} period={period} onPeriodChange={setPeriod} onRefresh={refresh} onExport={exportEvents} exportDisabled={!data?.events?.length} />
      <AsyncState loading={loading} error={error} onRetry={reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {data && (
          <>
            <TopStatsRow currency={data.currency} checkInsToday={data.checkInsToday} members={data.members} content={data.content} figures={data.figures} />
            <SummaryTilesRow currency={data.currency} checkInsToday={data.checkInsToday} members={data.members} content={data.content} figures={data.figures} />
            <div className="grid items-stretch gap-2.5 lg:grid-cols-3">
              <div className="min-w-0 lg:col-span-2">
                <CheckInsChart hourly={data.hourly} peak={data.peak} />
              </div>
              <div className="min-w-0">
                <RevenueBreakdownCard currency={data.currency} periodLabel={data.figures.label} revenue={data.figures.revenue} />
              </div>
            </div>
            {data.zones === null ? <SectionUnavailable title={zones.title} /> : <BusyZones zones={data.zones} totalToday={data.totalToday} />}
            <div className="grid items-stretch gap-2.5 lg:grid-cols-3">
              <div className="min-w-0 lg:col-span-2">{data.events === null ? <SectionUnavailable title={events.title} /> : <RecentEvents events={data.events} />}</div>
              <div className="min-w-0">{data.facility === null ? <SectionUnavailable title={facility.title} /> : <FacilityLoadCard facility={data.facility} checkInsToday={data.checkInsToday} />}</div>
            </div>
          </>
        )}
      </AsyncState>
    </div>
  );
}
