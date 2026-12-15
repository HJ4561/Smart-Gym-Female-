// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
import ProgressMeter from '../member-shared/ProgressMeter';
// Import texts and helpers.
import { adminInsightsText } from '../../data/admin/insights';
import { formatNumber } from '../../utils/formatNumber';

// Number of days that the visit figures cover, used for the plain daily average.
const VISIT_DAYS = 30;

// Six compact tiles with the headline figures of the membership.
export default function InsightStats({ stats }) {
  // Read the texts and icons of the tiles.
  const { label, active, joined, lapsed, visited, visits, duration } = adminInsightsText.stats;
  // Share of the accounts that have an active membership; no accounts at all gives zero percent instead of NaN.
  const activePercent = stats.totalMembers > 0 ? Math.round((stats.activeMembers / stats.totalMembers) * 100) : 0;
  // Visit rate with at most one decimal.
  const visitRate = Number(stats.visitRate.toFixed(1));
  // Plain average of the visits per day; it is a division of the total, not a measured figure.
  const perDay = Math.round(stats.visits / VISIT_DAYS);
  // The average visit is unknown for a new gym.
  const hasDuration = stats.avgVisitMinutes !== null;

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
      <Reveal from="up" distance={30} duration={0.6}>
        <StatCard label={active.label} icon={active.icon} value={stats.activeMembers} unit={`${active.ofWord} ${stats.totalMembers} ${active.caption}`} footer={<ProgressMeter value={activePercent} label={active.label} />} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.06}>
        <StatCard label={joined.label} icon={joined.icon} value={stats.newMembers} caption={joined.caption} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.12}>
        <StatCard label={lapsed.label} icon={lapsed.icon} value={stats.lapsed} caption={lapsed.caption} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.18}>
        <StatCard label={visited.label} icon={visited.icon} value={`${visitRate}%`} caption={`${stats.activeVisitors} ${visited.captionSuffix}`} footer={<ProgressMeter value={visitRate} label={visited.label} />} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.24}>
        <StatCard label={visits.label} icon={visits.icon} value={formatNumber(stats.visits)} caption={visits.caption} footer={`${visits.footerPrefix}${perDay} ${visits.footerSuffix}`} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.3}>
        <StatCard label={duration.label} icon={duration.icon} value={hasDuration ? stats.avgVisitMinutes : duration.unknown} unit={hasDuration ? duration.unit : undefined} caption={duration.caption} className="h-full" />
      </Reveal>
    </section>
  );
}
