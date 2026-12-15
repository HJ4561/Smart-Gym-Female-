// Import shared pieces.
import Reveal from '../ui/Reveal';
import SectionTag from '../ui/SectionTag';
import ZoneCard from './ZoneCard';
// Import texts.
import { adminDashboardText } from '../../data/admin/dashboard';

// Row of zone cards with a heading, a colour legend and the number of zones together with the people counted today.
export default function BusyZones({ zones, totalToday }) {
  // Read the texts of the section.
  const { eyebrow, title, legend, summarySuffix, todaySuffix, emptyMessage } = adminDashboardText.zones;

  // Render the heading and the grid of cards.
  return (
    <section aria-labelledby="busy-zones-title" className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <SectionTag>{eyebrow}</SectionTag>
          <h2 id="busy-zones-title" className="text-base font-extrabold sm:text-lg">
            {title}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold text-muted">
          {legend.map((item) => (
            <span key={item.level} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`size-2 rounded-full ${item.dotClass}`} />
              {item.label}
            </span>
          ))}
          <span className="text-charcoal">
            {zones.length} {summarySuffix} · {totalToday} {todaySuffix}
          </span>
        </div>
      </div>
      {/* Without any zone the section explains why the grid is empty instead of leaving a gap. */}
      {zones.length === 0 ? (
        <p className="rounded-2xl bg-white p-4 text-center text-[11px] text-muted shadow-card">{emptyMessage}</p>
      ) : (
        <Reveal from="up" distance={30} duration={0.6}>
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {zones.map((zone) => (
              <ZoneCard key={zone.id} zone={zone} />
            ))}
          </ul>
        </Reveal>
      )}
    </section>
  );
}
