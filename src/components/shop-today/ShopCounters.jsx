// Import the router link and the shared pieces.
import { Link } from 'react-router-dom';
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { shopTodayText } from '../../data/shop/today';
import { formatMoney } from '../../utils/formatMoney';

// Tiles with the figures of the shop; a tile opens the page it belongs to, and the tiles that ask for attention are tinted when their figure is above zero.
export default function ShopCounters({ stats }) {
  // Read the texts of the tiles.
  const { label, items } = shopTodayText.counters;
  const { currency } = shopTodayText;

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-4">
      {items.map((tile, index) => {
        const raw = stats[tile.key];
        const value = tile.money ? formatMoney(raw) : raw;
        // Waiting items and low stock warn in amber, an empty shelf warns in red.
        const alert = raw > 0 && tile.tone;
        return (
          <Reveal key={tile.key} from="up" distance={30} duration={0.6} delay={index * 0.05}>
            <Link to={tile.to} className="block h-full rounded-xl focus-visible:outline-gold" aria-label={`${tile.label}: ${value}`}>
              <StatCard
                label={tile.label}
                icon={tile.icon}
                prefix={tile.money ? currency : undefined}
                value={alert === 'warning' ? <span className="text-amber-700">{value}</span> : value}
                danger={alert === 'danger'}
                tinted={Boolean(tile.money)}
                className={tile.money ? 'h-full bg-gold-soft/70' : 'h-full'}
              />
            </Link>
          </Reveal>
        );
      })}
    </section>
  );
}
