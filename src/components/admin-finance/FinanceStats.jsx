// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { adminFinanceText } from '../../data/admin/finance';
import { formatMoney } from '../../utils/formatMoney';

// Four summary tiles: money received in the period, this month, payments that need a look and refunds; the figures are shown exactly as the backend sends them.
export default function FinanceStats({ summary, currency }) {
  // Read the texts and icons of the tiles.
  const { label, received, month, review, refunds } = adminFinanceText.stats;
  const money = (value) => formatMoney(value);

  // Tiles in display order.
  const tiles = [
    { ...received, value: money(summary.received), caption: `${summary.rangeLabel} · ${summary.payments} ${received.captionMiddle}`, tinted: true },
    { ...month, value: money(summary.thisMonth), caption: `${month.captionPrefix} ${currency} ${money(summary.runRate)}` },
    { ...review, value: money(summary.reviewAmount), caption: `${summary.reviewCount} ${review.captionSuffix}`, tinted: true },
    { ...refunds, value: money(summary.refunds), caption: summary.rangeLabel },
  ];

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 xl:grid-cols-4 print:hidden">
      {tiles.map((tile, index) => (
        <Reveal key={tile.label} from="up" distance={30} duration={0.6} delay={index * 0.05}>
          <StatCard label={tile.label} icon={tile.icon} prefix={currency} value={tile.value} caption={tile.caption} tinted={tile.tinted} className="h-full" />
        </Reveal>
      ))}
    </section>
  );
}
