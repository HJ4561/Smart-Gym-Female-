// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the insights sections.
import InsightStats from '../../components/admin-insights/InsightStats';
import AttentionList from '../../components/admin-insights/AttentionList';
import MonthlyBarChart from '../../components/admin-insights/MonthlyBarChart';
// Import the hook, texts and helpers.
import { useAdminInsights } from '../../hooks/useAdminInsights';
import { adminInsightsText } from '../../data/admin/insights';
import { formatClockTime } from '../../utils/formatClockTime';
import { t as tr } from '../../i18n/translate';

// Membership health report: headline figures, the work that waits for an administrator and the monthly trends.
export default function AdminInsightsPage() {
  // Read the texts of the page.
  const { header, loadingLabel, errorMessage, charts } = adminInsightsText;
  const { updatedIcon: UpdatedIcon, exportIcon: ExportIcon } = header;
  // Load the report and the export action.
  const { data, loading, error, reload, exportReport } = useAdminInsights();

  // Render the header, then the sections once the data is loaded.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Insights")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-insights-title">
        {data && (
          <div className="flex flex-wrap items-center gap-2">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold shadow-card">
              <UpdatedIcon aria-hidden="true" className="size-3.5 text-gold-dark" />
              <span className="font-bold uppercase tracking-wider">
                {header.updatedPrefix} {formatClockTime(data.updatedAt)}
              </span>
            </p>
            <Button type="button" variant="dark" size="sm" onClick={exportReport} icon={<ExportIcon aria-hidden="true" className="size-4" />}>
              {header.exportLabel}
            </Button>
          </div>
        )}
      </MemberPageHeader>
      <AsyncState loading={loading} error={error} onRetry={reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {data && (
          <>
            <InsightStats stats={data.kpis} />
            <AttentionList items={data.attention} />
            <div className="grid items-stretch gap-2.5 lg:grid-cols-2">
              <MonthlyBarChart
                eyebrow={charts.joined.eyebrow}
                title={charts.joined.title}
                totalLabel={charts.joined.totalLabel}
                points={data.growth.map((month) => ({ label: month.label, value: month.newMembers, flag: month.flag }))}
                legend={charts.joined.legend}
                barClass="fill-gold"
                flagClass="fill-gold-dark"
                direction="left"
              />
              <MonthlyBarChart
                eyebrow={charts.lapsed.eyebrow}
                title={charts.lapsed.title}
                totalLabel={charts.lapsed.totalLabel}
                points={data.growth.map((month) => ({ label: month.label, value: month.ended, flag: month.flag }))}
                legend={charts.lapsed.legend}
                barClass="fill-muted"
                flagClass="fill-gold-dark"
                direction="right"
              />
            </div>
          </>
        )}
      </AsyncState>
    </div>
  );
}
