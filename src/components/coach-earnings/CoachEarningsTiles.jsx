// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { coachEarningsText } from '../../data/coach/earnings';
import { formatMoney } from '../../utils/formatMoney';

// Four tiles with what members paid in the last 30 days: sessions, courses, classes and machine videos.
export default function CoachEarningsTiles({ earnings }) {
  // Read the texts and icons of the tiles.
  const { tiles, currency } = coachEarningsText;

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={tiles.label} className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {tiles.items.map(({ key, label, icon }, index) => (
        <Reveal key={key} from="up" distance={30} duration={0.6} delay={index * 0.05}>
          <StatCard label={label} icon={icon} prefix={currency} value={formatMoney(earnings[key])} caption={tiles.caption} className="h-full" />
        </Reveal>
      ))}
    </section>
  );
}
