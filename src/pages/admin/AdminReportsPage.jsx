// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the reports sections.
import PeriodCard from '../../components/admin-reports/PeriodCard';
import ReportCard from '../../components/admin-reports/ReportCard';
import ExportHistory from '../../components/admin-reports/ExportHistory';
// Import hooks, the API call and texts.
import { useApiResource } from '../../hooks/useApiResource';
import { useReportCenter } from '../../hooks/useReportCenter';
import { getAdminReports } from '../../api/adminReports.api';
import { adminReportsText } from '../../data/admin/reports';
import { t as tr } from '../../i18n/translate';

// Header of the page; the refresh button is only passed once the center state exists.
function ReportsHeader({ center }) {
  // Read the texts and the icon of the header.
  const { header } = adminReportsText;
  const { refreshIcon: RefreshIcon } = header;

  // Render the header with its single button when there is a center state.
  return (
    <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-reports-title">
      {center && (
        <Button type="button" variant="light" size="sm" disabled={center.refreshing} onClick={center.refreshArchive} icon={<RefreshIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
          {header.refreshLabel}
        </Button>
      )}
    </MemberPageHeader>
  );
}

// Header and content of the page once the templates and the archive are loaded; it owns the period and the actions.
function ReportsLoaded({ data }) {
  // Get the state and actions of the report center.
  const center = useReportCenter(data);

  // Render the header, the period, the template cards and the archive.
  return (
    <>
      <ReportsHeader center={center} />
      <PeriodCard center={center} />
      <FormAlert status={center.notice.status} message={center.notice.message} />
      <section aria-label={tr("Reports")} className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 xl:grid-cols-3">
        {center.templates.map((template, index) => (
          <ReportCard key={template.key} template={template} index={index} preparing={center.preparing === template.key} disabled={Boolean(center.preparing)} onDownload={center.generate} />
        ))}
      </section>
      <ExportHistory center={center} />
    </>
  );
}

// Business reports: choose a period, download any report as a CSV file and find earlier reports in the archive.
export default function AdminReportsPage() {
  // Read the texts of the states.
  const { loadingLabel, errorMessage } = adminReportsText;
  // Load the templates and the archive.
  const { data, loading, error, reload } = useApiResource(getAdminReports);

  // Render a plain header while loading, and the full page once the data is loaded.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Reports")} noindex />
      {!data && <ReportsHeader />}
      <AsyncState loading={loading} error={error} onRetry={reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {data && <ReportsLoaded data={data} />}
      </AsyncState>
    </div>
  );
}
