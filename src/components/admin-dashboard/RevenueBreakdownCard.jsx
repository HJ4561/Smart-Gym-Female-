// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import ProgressMeter from '../member-shared/ProgressMeter';
// Import texts and helpers.
import { adminDashboardText } from '../../data/admin/dashboard';
import { formatMoney } from '../../utils/formatMoney';

// Card that splits the revenue of the selected period into its streams, with two key figures below.
export default function RevenueBreakdownCard({ currency, periodLabel, revenue }) {
  // Read the texts of the card.
  const { title, emptyMessage, averageLabel, annualLabel } = adminDashboardText.revenue;

  // Render the heading, one bar per stream and the key figures.
  return (
    <Reveal from="right" distance={50} duration={0.7} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{periodLabel}</p>
            <h2 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h2>
          </div>
          <p className="text-right text-xs font-extrabold text-gold-deep">
            {currency} {formatMoney(revenue.total)}
          </p>
        </div>

        {/* The streams of the backend: any number of rows, each with its amount and share. */}
        {revenue.streams.length === 0 ? (
          <p className="rounded-xl bg-alabaster/70 p-4 text-center text-[11px] text-muted">{emptyMessage}</p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {revenue.streams.map((stream, index) => (
              <li key={`${stream.label}-${index}`} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-2 text-[10px]">
                  <span className="font-bold uppercase tracking-wider text-muted">{stream.label}</span>
                  <span className="font-extrabold">
                    {currency} {formatMoney(stream.value)} <span className="font-semibold text-muted">({stream.percent.toFixed(1)}%)</span>
                  </span>
                </div>
                <ProgressMeter value={stream.percent} label={stream.label} />
              </li>
            ))}
          </ul>
        )}

        <dl className="mt-auto flex flex-col gap-1.5 rounded-xl bg-alabaster p-3 text-[10px]">
          <div className="flex items-baseline justify-between gap-2">
            <dt className="font-bold uppercase tracking-wider text-muted">{averageLabel}</dt>
            <dd className="text-xs font-extrabold">
              {currency} {formatMoney(revenue.averagePerMember)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <dt className="font-bold uppercase tracking-wider text-muted">{annualLabel}</dt>
            <dd className="text-xs font-extrabold">
              {currency} {formatMoney(revenue.annualRunRate)}
            </dd>
          </div>
        </dl>
      </PanelCard>
    </Reveal>
  );
}
