// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { adminFacilitiesText } from '../../data/admin/facilities';
import { formatMoney } from '../../utils/formatMoney';

// Five compact tiles: the size of the directory, what is published and bookable, the members with add-ons and the add-on revenue.
export default function FacilityStats({ summary }) {
  // Read the texts and icons of the tiles.
  const { label, total, website, bookable, members, revenue } = adminFacilitiesText.stats;
  // Share of the facilities that are on the website.
  const percent = summary.total ? Math.round((summary.onWebsite / summary.total) * 100) : 0;

  // Tiles in display order; the figures come from the summary of the backend.
  const tiles = [
    { ...total, value: summary.total },
    { ...website, value: summary.onWebsite, caption: `${percent}% ${website.captionSuffix}` },
    { ...bookable, value: summary.bookable },
    { ...members, value: summary.membersWithAddons },
  ];

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
      {tiles.map((tile, index) => (
        <Reveal key={tile.label} from="up" distance={30} duration={0.6} delay={index * 0.05}>
          <StatCard label={tile.label} icon={tile.icon} value={tile.value} caption={tile.caption} className="h-full" />
        </Reveal>
      ))}
      <Reveal from="up" distance={30} duration={0.6} delay={tiles.length * 0.05} className="col-span-2 md:col-span-1">
        <StatCard tinted label={revenue.label} icon={revenue.icon} prefix={revenue.currency} value={formatMoney(summary.addonRevenue)} className="h-full bg-gold-soft/70" />
      </Reveal>
    </section>
  );
}
