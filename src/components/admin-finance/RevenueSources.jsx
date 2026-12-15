// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import ProgressMeter from '../member-shared/ProgressMeter';
// Import texts and helpers.
import { adminFinanceText } from '../../data/admin/finance';
import { formatMoney } from '../../utils/formatMoney';
import { cn } from '../../utils/cn';

// Card that splits the money of the period by type and by payment method; "data" is null when the answer could not be loaded.
export default function RevenueSources({ data, currency, periodLabel }) {
  // Read the texts of the card.
  const { title, byType: byTypeLabel, byMethod: byMethodLabel } = adminFinanceText.sources;
  const { unavailableMessage } = adminFinanceText;

  // Render the heading and either the message or the two lists.
  return (
    <Reveal from="left" distance={40} duration={0.6} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{periodLabel}</p>
            <h2 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h2>
          </div>
          {data && (
            <p className="text-right text-xs font-extrabold text-gold-deep">
              {currency} {formatMoney(data.total)}
            </p>
          )}
        </div>

        {data === null ? (
          <p role="status" className="text-[11px] text-muted sm:text-xs">
            {unavailableMessage}
          </p>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{byTypeLabel}</p>
              <ul className="flex flex-col gap-2.5">
                {data.streams.map((item, index) => (
                  <li key={`${item.label}-${index}`} className="flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-2 text-[11px]">
                      <span className="font-semibold">{item.label}</span>
                      <span className="font-semibold text-muted">
                        <strong className="font-extrabold text-charcoal">
                          {currency} {formatMoney(item.value)}
                        </strong>{' '}
                        · {item.percent.toFixed(1)}%
                      </span>
                    </div>
                    <ProgressMeter value={item.percent} label={item.label} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-auto flex flex-col gap-2 border-t border-gold-soft/70 pt-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{byMethodLabel}</p>
              <ul className="grid grid-cols-2 gap-2">
                {data.methods.map((item, index) => (
                  <li key={`${item.label}-${index}`} className={cn('flex flex-col gap-1 rounded-xl p-3', index % 2 === 0 ? 'bg-alabaster' : 'bg-cream/60')}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold">{item.label}</span>
                      <span className="text-sm font-extrabold">{Math.round(item.percent)}%</span>
                    </div>
                    <p className="text-xs font-extrabold">
                      {currency} {formatMoney(item.value)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </PanelCard>
    </Reveal>
  );
}
