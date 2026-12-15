// Import the router link and the shared pieces.
import { Link } from 'react-router-dom';
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import the texts.
import { nutritionTodayText } from '../../data/nutritionPortal/today';

// Tiles with the counters of the clients; a tile opens the client list filtered by its status, and the tile of the plans to review is tinted when something waits.
export default function NutritionCounters({ stats }) {
  // Read the texts of the tiles.
  const { label, items } = nutritionTodayText.counters;

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-4">
      {items.map((tile, index) => {
        const value = stats[tile.key];
        const warn = value > 0 && tile.tone === 'warning';
        return (
          <Reveal key={tile.key} from="up" distance={30} duration={0.6} delay={index * 0.05}>
            <Link to={tile.to} className="block h-full rounded-xl focus-visible:outline-gold" aria-label={`${tile.label}: ${value}`}>
              <StatCard label={tile.label} icon={tile.icon} value={warn ? <span className="text-amber-700">{value}</span> : value} className="h-full" />
            </Link>
          </Reveal>
        );
      })}
    </section>
  );
}
