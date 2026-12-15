// Import the router link and the shared pieces.
import { Link } from 'react-router-dom';
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and the hook.
import { deskTodayText } from '../../data/desk/today';
import { useDeskAccess } from '../../hooks/useDeskAccess';

// Tiles with the counters of the day; only the tiles of the modules the receptionist may use are shown, and a tile opens the page it belongs to.
export default function DeskCounters({ model }) {
  // Read the texts and the modules of the receptionist.
  const { label, items } = deskTodayText.counters;
  const { has } = useDeskAccess();
  // Keep the tiles whose module is ticked and whose counter was sent.
  const tiles = items.filter((item) => has(item.module) && model[item.key] !== null);
  if (tiles.length === 0) return null;

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
      {tiles.map((tile, index) => (
        <Reveal key={tile.key} from="up" distance={30} duration={0.6} delay={index * 0.05}>
          <Link to={tile.to} className="block h-full rounded-xl focus-visible:outline-gold" aria-label={`${tile.label}: ${model[tile.key]}`}>
            <StatCard label={tile.label} icon={tile.icon} value={model[tile.key]} caption={tile.caption} className="h-full" />
          </Link>
        </Reveal>
      ))}
    </section>
  );
}
