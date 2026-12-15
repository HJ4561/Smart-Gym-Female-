// Import shared pieces.
import { adminFinanceText } from '../../data/admin/finance';
import { cn } from '../../utils/cn';

// Segmented control with the report periods and, once the report is loaded, the label of the chosen period.
export default function RangeTabs({ range, onChange, rangeLabel }) {
  // Read the texts and the icon of the control.
  const { ranges, rangesLabel, periodPrefix, periodIcon: PeriodIcon } = adminFinanceText;

  // Render the buttons and the period pill.
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between print:hidden">
      <div role="group" aria-label={rangesLabel} className="scrollbar-none -mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex shrink-0 gap-1 rounded-full bg-alabaster p-1">
          {ranges.map((item) => (
            <button key={item.id} type="button" aria-pressed={range === item.id} onClick={() => onChange(item.id)} className={cn('rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wide transition-colors', range === item.id ? 'bg-gold text-charcoal' : 'text-muted hover:text-charcoal')}>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      {/* The backend sends a label for the period instead of dates. */}
      {rangeLabel && (
        <p className="inline-flex items-center gap-1.5 self-start rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted shadow-card sm:self-auto">
          <PeriodIcon aria-hidden="true" className="size-3.5 text-gold-dark" />
          {periodPrefix} <span className="text-charcoal">{rangeLabel}</span>
        </p>
      )}
    </div>
  );
}
