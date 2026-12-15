// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { adminDashboardText } from '../../data/admin/dashboard';
import { formatMoney } from '../../utils/formatMoney';
import { t as tr } from '../../i18n/translate';

// Top row of four statistic tiles: check-ins, active members, revenue of the period and content waiting for approval; every number comes from the backend.
export default function TopStatsRow({ currency, checkInsToday, members, content, figures }) {
  // Read the texts and icons of the tiles.
  const { checkIns, members: membersText, revenue, content: contentText } = adminDashboardText.topStats;

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={tr("Key figures")} className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      <Reveal from="up" distance={30} duration={0.6}>
        <StatCard label={checkIns.label} icon={checkIns.icon} value={checkInsToday} unit={checkIns.unit} caption={checkIns.caption} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.08}>
        <StatCard
          label={membersText.label}
          icon={membersText.icon}
          value={members.active}
          unit={`${members.total} ${membersText.unitSuffix}`}
          caption={`${members.expiringSoon} ${membersText.caption}`}
          className="h-full"
        />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.16}>
        <StatCard
          label={revenue.label}
          icon={revenue.icon}
          prefix={currency}
          value={formatMoney(figures.revenue.total)}
          caption={figures.label}
          footer={`${figures.revenue.payments} ${revenue.footerSuffix}`}
          className="h-full"
        />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.24}>
        <StatCard label={contentText.label} icon={contentText.icon} value={content.pending} unit={contentText.unit} caption={`${content.live} ${contentText.captionSuffix}`} className="h-full" />
      </Reveal>
    </section>
  );
}
