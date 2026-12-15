// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
// Import texts and helpers.
import { coachEarningsText } from '../../data/coach/earnings';
import { formatMoney } from '../../utils/formatMoney';

// Card with the earnings of all time: the four parts and the total line in gold.
export default function CoachAllTimeCard({ earnings }) {
  // Read the texts of the card.
  const { allTime, tiles, currency } = coachEarningsText;

  // Render the heading, the four parts and the total.
  return (
    <Reveal from="right" distance={50} duration={0.7} className="h-full">
      <PanelCard as="section" aria-label={allTime.title} className="flex h-full flex-col gap-2.5">
        <h2 className="text-sm font-extrabold sm:text-base">{allTime.title}</h2>
        <dl className="flex flex-col divide-y divide-gold-soft/50 text-[11px]">
          {tiles.items.map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between gap-2 py-2">
              <dt className="text-muted">{label}</dt>
              <dd className="font-semibold">
                {currency} {formatMoney(earnings[key])}
              </dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-2 pt-2.5 text-xs">
            <dt className="font-extrabold">{allTime.totalLabel}</dt>
            <dd className="font-extrabold text-gold-deep">
              {currency} {formatMoney(earnings.total)}
            </dd>
          </div>
        </dl>
      </PanelCard>
    </Reveal>
  );
}
