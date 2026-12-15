// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { dashboardText } from '../../data/member/dashboard';
import { formatPrice } from '../../utils/formatPrice';
import { t as tr } from '../../i18n/translate';

// Format the tonnage as a compact number such as "4.8K"; small amounts are shown in full.
function formatTonnage(kg) {
  // Values of one thousand or more are shortened to thousands with one decimal.
  if (kg >= 1000) return `${(kg / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return formatPrice(kg);
}

// Row of four statistic cards that stack in two columns on phones and four on large screens.
export default function StatsRow({ totals }) {
  // Read the texts of the cards.
  const { workouts, tonnage, streak, records } = dashboardText.stats;

  // Render the cards; each one rises into place with a short delay after the previous one.
  return (
    <section aria-label={tr("Training statistics")} className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      <Reveal from="up" distance={30} duration={0.6}>
        <StatCard
          label={workouts.label}
          icon={workouts.icon}
          value={totals.workouts}
          caption={totals.workoutsLast30 > 0 ? `${totals.workoutsLast30} ${workouts.captionSuffix}` : workouts.caption}
          className="h-full"
        />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.08}>
        <StatCard label={tonnage.label} icon={tonnage.icon} value={formatTonnage(totals.tonnageKg)} unit={tonnage.unit} caption={tonnage.caption} tinted className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.16}>
        <StatCard
          label={streak.label}
          icon={streak.icon}
          value={totals.streakDays}
          unit={streak.unit}
          caption={streak.caption}
          tinted
          className="h-full"
        />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.24}>
        <StatCard
          label={records.label}
          icon={records.icon}
          value={totals.personalRecords}
          caption={`${totals.personalRecords} ${records.captionSuffix}`}
          className="h-full"
        />
      </Reveal>
    </section>
  );
}
