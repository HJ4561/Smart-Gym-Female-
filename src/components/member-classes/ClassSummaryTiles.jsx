// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts.
import { classesText } from '../../data/member/classes';

// Three small tiles above the day chips: the classes of the week, the bookings of the member and the waitlist places.
export default function ClassSummaryTiles({ summary }) {
  // Read the texts of the tiles.
  const { sectionLabel, total, booked, waitlisted } = classesText.tiles;

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={sectionLabel} className="grid grid-cols-3 gap-2 sm:gap-2">
      <Reveal from="up" distance={30} duration={0.6}>
        <StatCard label={total.label} icon={total.icon} value={summary.total} caption={total.caption} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.08}>
        <StatCard label={booked.label} icon={booked.icon} value={summary.booked} caption={booked.caption} tinted className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.16}>
        <StatCard label={waitlisted.label} icon={waitlisted.icon} value={summary.waitlisted} caption={waitlisted.caption} className="h-full" />
      </Reveal>
    </section>
  );
}
