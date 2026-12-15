// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { adminPlansText } from '../../data/admin/plans';
import { formatMoney } from '../../utils/formatMoney';

// Four compact tiles: tiers on the website, signups, the entry price and the hidden tiers.
export default function PlanStats({ summary }) {
  // Read the texts and icons of the tiles.
  const { label, catalog, signups, entry, hidden } = adminPlansText.stats;

  // Tiles in display order; the figures follow from the catalog.
  const tiles = [
    { ...catalog, value: summary.visibleCount, unit: catalog.unit, caption: `${summary.visiblePercent}${catalog.captionSuffix}` },
    { ...signups, value: summary.signups, unit: signups.unit, caption: `${signups.captionPrefix} ${summary.totalCount} ${signups.captionSuffix}` },
    { ...entry, value: summary.cheapest ? formatMoney(summary.cheapest.monthly) : '--', prefix: entry.currency, caption: summary.cheapest ? `${summary.cheapest.name} ${entry.captionSuffix}` : undefined },
    { ...hidden, value: summary.hiddenCount, unit: hidden.unit, caption: summary.hiddenCount === 0 ? hidden.cleanCaption : hidden.hiddenCaption },
  ];

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      {tiles.map((tile, index) => (
        <Reveal key={tile.label} from="up" distance={30} duration={0.6} delay={index * 0.05}>
          <StatCard label={tile.label} icon={tile.icon} prefix={tile.prefix} value={tile.value} unit={tile.unit} caption={tile.caption} className="h-full" />
        </Reveal>
      ))}
    </section>
  );
}
