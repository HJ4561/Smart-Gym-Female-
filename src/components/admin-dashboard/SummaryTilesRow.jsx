// Import shared pieces.
import Reveal from '../ui/Reveal';
import ProgressMeter from '../member-shared/ProgressMeter';
import SummaryTile from './SummaryTile';
import BubbleStat from './BubbleStat';
// Import texts and helpers.
import { adminDashboardText } from '../../data/admin/dashboard';
import { formatMoney } from '../../utils/formatMoney';

// Second row of four summary tiles: revenue, memberships, content pipeline and member activity.
export default function SummaryTilesRow({ currency, checkInsToday, members, content, figures }) {
  // Read the texts and icons of the tiles.
  const { label, revenue, memberships, content: contentText, activity } = adminDashboardText.summary;
  // Share of the accounts that have an active membership; an empty gym gives zero percent instead of NaN.
  const ratio = members.total > 0 ? Math.round((members.active / members.total) * 100) : 0;

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      <Reveal from="up" distance={30} duration={0.6}>
        <SummaryTile label={revenue.label} prefix={currency} value={formatMoney(figures.revenue.total)} caption={`${figures.label} · ${figures.revenue.payments} ${revenue.paymentsSuffix}`} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.08}>
        <SummaryTile label={memberships.label} value={members.active} suffix={`/ ${members.total}`} caption={`${members.expiringSoon} ${memberships.expiringSuffix}`} className="h-full">
          <div className="flex flex-col gap-1">
            <p className="text-[10px] text-muted">
              {memberships.ratioLabel} <span className="font-bold text-charcoal">{ratio}%</span>
            </p>
            <ProgressMeter value={ratio} label={memberships.ratioLabel} />
          </div>
        </SummaryTile>
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.16}>
        <SummaryTile label={contentText.label} value={content.live + content.pending} caption={`${content.pending} ${contentText.captionSuffix}`} className="h-full">
          <div className="flex items-center gap-2">
            <BubbleStat label={contentText.liveLabel} value={content.live} />
            <BubbleStat label={contentText.pendingLabel} value={content.pending} accent />
          </div>
        </SummaryTile>
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.24}>
        <SummaryTile label={activity.label} value={figures.workouts} caption={`${checkInsToday} ${activity.captionSuffix}`} className="h-full">
          <div className="flex items-center gap-2">
            <BubbleStat label={activity.workoutsLabel} value={figures.workouts} />
            <BubbleStat label={activity.ordersLabel} value={figures.shopOrders} />
          </div>
        </SummaryTile>
      </Reveal>
    </section>
  );
}
