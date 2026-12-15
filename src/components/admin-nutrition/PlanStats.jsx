// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { adminNutritionText } from '../../data/admin/nutrition';
import { formatMoney } from '../../utils/formatMoney';

// Four compact tiles: plans awaiting review, active protocols, dietitians on duty and the average fee.
export default function PlanStats({ counts, summary }) {
  // Read the texts and icons of the tiles.
  const { label, review, active, onDuty, fee } = adminNutritionText.stats;
  // The fee is shown only when at least one nutritionist has a rate.
  const hasFee = summary.averageFee !== null;

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      <Reveal from="up" distance={30} duration={0.6}>
        <StatCard label={review.label} icon={review.icon} value={counts.review} unit={review.unitSuffix} tinted className="h-full bg-gold-soft/70" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.08}>
        <StatCard label={active.label} icon={active.icon} value={counts.active} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.16}>
        <StatCard label={onDuty.label} icon={onDuty.icon} value={summary.onDuty} unit={onDuty.unitSuffix} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.24}>
        <StatCard label={fee.label} icon={fee.icon} value={hasFee ? formatMoney(summary.averageFee) : fee.empty} unit={hasFee ? fee.currency : undefined} className="h-full" />
      </Reveal>
    </section>
  );
}
