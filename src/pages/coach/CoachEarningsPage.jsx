// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import MonthlyBarChart from '../../components/admin-insights/MonthlyBarChart';
// Import the earnings sections, the hook and the texts.
import CoachEarningsTiles from '../../components/coach-earnings/CoachEarningsTiles';
import CoachAllTimeCard from '../../components/coach-earnings/CoachAllTimeCard';
import { useCoachEarnings } from '../../hooks/useCoachEarnings';
import { coachEarningsText } from '../../data/coach/earnings';
import { t as tr } from '../../i18n/translate';

// Earnings of the coach: the four tiles of the last 30 days, the bar chart of the last six months and the card of all time.
export default function CoachEarningsPage() {
  // Read the texts of the header, the chart and the states.
  const { header, chart, loadingLabel, errorMessage } = coachEarningsText;
  const { data, loading, error, reload } = useCoachEarnings();
  // The newest month is flagged as the current month.
  const points = (data?.months ?? []).map((month, index, list) => ({ label: month.label, value: month.value, flag: index === list.length - 1 }));

  // Render the header, the tiles, and the chart next to the all-time card.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Earnings")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="coach-earnings-title" />
      <AsyncState loading={loading} error={error} onRetry={reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {data && (
          <>
            <CoachEarningsTiles earnings={data.last30} />
            <div className="grid items-stretch gap-2.5 lg:grid-cols-[2fr_1fr]">
              {points.length > 0 && <MonthlyBarChart eyebrow={chart.eyebrow} title={chart.title} totalLabel={chart.totalLabel} points={points} legend={chart.legend} barClass="fill-gold" flagClass="fill-gold-dark" direction="left" />}
              <CoachAllTimeCard earnings={data.allTime} />
            </div>
          </>
        )}
      </AsyncState>
    </div>
  );
}
