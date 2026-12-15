// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts.
import { adminClassesText } from '../../data/admin/classes';

// Six compact tiles: classes, spots, fill rate, full classes, waitlists and members booked.
export default function ClassStats({ stats }) {
  // Read the texts and icons of the tiles.
  const { label, classes, spots, fill, full, waitlist, members } = adminClassesText.stats;

  // Tiles in display order; the figures come straight from the statistics of the backend, which already sends the fill rate as a percent.
  const tiles = [
    { ...classes, value: stats.total, caption: stats.paused > 0 ? classes.pausedCaption(stats.paused) : undefined },
    { ...spots, value: stats.booked },
    { ...fill, value: `${stats.fillRate.toFixed(1)}%`, tinted: true },
    { ...full, value: stats.full },
    { ...waitlist, value: stats.waitlisted },
    { ...members, value: stats.members },
  ];

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6 print:hidden">
      {tiles.map((tile, index) => (
        <Reveal key={tile.label} from="up" distance={30} duration={0.6} delay={index * 0.05}>
          <StatCard label={tile.label} icon={tile.icon} value={tile.value} caption={tile.caption} tinted={tile.tinted} className="h-full" />
        </Reveal>
      ))}
    </section>
  );
}
