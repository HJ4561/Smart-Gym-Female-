// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { adminTrainerHoursText } from '../../data/admin/trainerHours';
import { formatMoney } from '../../utils/formatMoney';

// Four compact tiles: trainers, weekly capacity, upcoming sessions and the average hourly rate.
export default function HoursStats({ summary }) {
  // Read the texts and icons of the tiles.
  const { label, currency, trainers, capacity, upcoming, rate } = adminTrainerHoursText.stats;

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 lg:grid-cols-4 print:hidden">
      <Reveal from="up" distance={30} duration={0.6}>
        <StatCard label={trainers.label} icon={trainers.icon} value={summary.trainers} caption={trainers.caption} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.08}>
        <StatCard label={capacity.label} icon={capacity.icon} value={summary.weeklyHours} unit={capacity.unit} caption={capacity.caption} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.16}>
        <StatCard label={upcoming.label} icon={upcoming.icon} value={summary.upcoming} caption={upcoming.caption} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.24}>
        <StatCard
          label={rate.label}
          icon={rate.icon}
          prefix={summary.averageRate === null ? undefined : currency}
          value={summary.averageRate === null ? rate.empty : formatMoney(summary.averageRate)}
          caption={rate.caption}
          tinted
          className="h-full bg-gold-soft/70"
        />
      </Reveal>
    </section>
  );
}
