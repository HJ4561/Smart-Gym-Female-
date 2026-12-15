// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { coachVideosText } from '../../data/coach/videos';
import { formatMoney } from '../../utils/formatMoney';

// Row of the four tiles of the videos page: the number of videos, the free ones, the purchases of members and the sales.
export default function CoachVideoStats({ stats }) {
  // Read the texts and icons of the tiles.
  const { label, currency, videos, free, bought, sales } = coachVideosText.tiles;

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      <Reveal from="up" distance={30} duration={0.6}>
        <StatCard label={videos.label} icon={videos.icon} value={stats.total} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.05}>
        <StatCard label={free.label} icon={free.icon} value={stats.free} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.1}>
        <StatCard label={bought.label} icon={bought.icon} value={stats.purchases} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.15}>
        <StatCard label={sales.label} icon={sales.icon} prefix={currency} value={formatMoney(stats.sales)} className="h-full" />
      </Reveal>
    </section>
  );
}
