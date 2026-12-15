// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { adminShopProductsText } from '../../data/admin/shopProducts';
import { formatMoney } from '../../utils/formatMoney';

// Compact tiles: product counts by state, the items that wait for approval, the orders to prepare and the order figures of the last 30 days.
export default function ProductStats({ stats }) {
  // Read the texts and icons of the tiles.
  const { label, onSale, low, out, hidden, waiting, toPrepare, orders, sales } = adminShopProductsText.stats;
  const { currency } = adminShopProductsText;
  // Tiles in display order; the low stock tile warns in amber and the sales tile has a currency prefix and a tinted surface.
  const tiles = [
    { ...onSale, value: stats.onSale },
    { ...low, value: stats.low, valueClass: 'text-amber-700' },
    { ...out, value: stats.out },
    { ...hidden, value: stats.hidden },
    { ...waiting, value: stats.waiting, valueClass: stats.waiting > 0 ? 'text-amber-700' : undefined },
    { ...toPrepare, value: stats.toPrepare },
    { ...orders, value: stats.orders },
    { ...sales, value: formatMoney(stats.sales), prefix: currency, tinted: true },
  ];

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-4">
      {tiles.map((tile, index) => (
        <Reveal key={tile.label} from="up" distance={30} duration={0.6} delay={index * 0.06}>
          <StatCard
            label={tile.label}
            icon={tile.icon}
            prefix={tile.prefix}
            value={tile.valueClass ? <span className={tile.valueClass}>{tile.value}</span> : tile.value}
            tinted={tile.tinted}
            className={tile.tinted ? 'h-full bg-gold-soft/70' : 'h-full'}
          />
        </Reveal>
      ))}
    </section>
  );
}
