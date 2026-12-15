// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts.
import { adminRegistrationsText } from '../../data/admin/registrations';

// Six compact tiles: signups by status plus the signups of today.
export default function RegistrationStats({ stats }) {
  // Read the texts and icons of the tiles.
  const { label, pending, paid, approved, rejected, todayTotal, todayPending } = adminRegistrationsText.stats;

  // Tiles in display order; the value of every tile comes from the statistics, and a tile shows a dash until they are loaded.
  const tiles = [
    { ...pending, value: stats?.pending ?? '--', className: 'bg-gold-soft/70' },
    { ...paid, value: stats?.paid ?? '--' },
    { ...approved, value: stats?.approved ?? '--' },
    { ...rejected, value: stats?.rejected ?? '--' },
    { ...todayTotal, value: stats?.todayTotal ?? '--' },
    { ...todayPending, value: stats?.todayPending ?? '--' },
  ];

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
      {tiles.map((tile, index) => (
        <Reveal key={tile.label} from="up" distance={30} duration={0.6} delay={index * 0.05}>
          <StatCard label={tile.label} icon={tile.icon} value={tile.value} caption={tile.caption} className={`h-full ${tile.className ?? ''}`} />
        </Reveal>
      ))}
    </section>
  );
}
