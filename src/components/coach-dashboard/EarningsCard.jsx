// Import shared pieces.
import { Link } from 'react-router-dom';
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
// Import texts, constants and helpers.
import { coachDashboardText } from '../../data/coach/dashboard';
import { COACH_ROUTES } from '../../constants/routes';
import { formatMoney } from '../../utils/formatMoney';

// Card with the earnings of the last 30 days: the four parts, the total and the link to the earnings page.
export default function EarningsCard({ earnings }) {
  // Read the texts of the card.
  const { title, linkLabel, parts, totalLabel } = coachDashboardText.earnings;
  const { currency } = coachDashboardText;

  // Render the heading, the four parts and the total.
  return (
    <Reveal from="up" distance={30} duration={0.6} delay={0.24} className="h-full">
      <PanelCard as="section" aria-label={title} className="flex h-full flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
          <Link to={COACH_ROUTES.EARNINGS} className="text-[10px] font-bold uppercase tracking-wide text-gold-deep underline underline-offset-4 decoration-gold-deep/60 transition-colors hover:decoration-gold-deep">
            {linkLabel}
          </Link>
        </div>
        <dl className="flex flex-col divide-y divide-gold-soft/50 text-[11px]">
          {parts.map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between gap-2 py-2">
              <dt className="text-muted">{label}</dt>
              <dd className="font-semibold">
                {currency} {formatMoney(earnings[key])}
              </dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-2 pt-2.5 text-xs">
            <dt className="font-extrabold">{totalLabel}</dt>
            <dd className="font-extrabold text-gold-deep">
              {currency} {formatMoney(earnings.total)}
            </dd>
          </div>
        </dl>
      </PanelCard>
    </Reveal>
  );
}
