// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
import Button from '../ui/Button';
// Import texts and helpers.
import { adminDashboardText } from '../../data/admin/dashboard';
import { formatClockTime } from '../../utils/formatClockTime';
import { cn } from '../../utils/cn';

// Bar above the figures: update time with a refresh button, the period switch and the export button.
export default function DashboardToolbar({ updatedAt, period, onPeriodChange, onRefresh, onExport, exportDisabled = false }) {
  // Read the texts and icons of the toolbar.
  const { updatedPrefix, timeZoneLabel, refreshLabel, refreshIcon: RefreshIcon, periodLabel, periods, exportLabel, exportIcon: ExportIcon } = adminDashboardText.toolbar;

  // Render the left and right groups.
  return (
    <PanelCard className="flex flex-col gap-2.5 sm:p-3 md:flex-row md:items-center md:justify-between">
      {/* Update time and refresh button; the time is hidden until the first answer has arrived. */}
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[10px] text-muted">
          {updatedAt && (
            <>
              <span className="font-bold uppercase tracking-wider text-charcoal">
                {updatedPrefix} {formatClockTime(updatedAt)}
              </span>
              <span aria-hidden="true"> · </span>
            </>
          )}
          {timeZoneLabel}
        </p>
        <button type="button" onClick={onRefresh} className="inline-flex items-center gap-1 rounded-full bg-alabaster px-2.5 py-1 text-[11px] font-semibold transition-colors hover:bg-gold-soft">
          <RefreshIcon aria-hidden="true" className="size-3.5" />
          {refreshLabel}
        </button>
      </div>

      {/* Period switch and export button. */}
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label={periodLabel} className="flex items-center gap-0.5 rounded-full bg-alabaster p-0.5">
          {periods.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={item === period}
              onClick={() => onPeriodChange(item)}
              className={cn('rounded-full px-3 py-1 text-[11px] font-semibold transition-colors', item === period ? 'bg-gold font-bold text-charcoal' : 'text-muted hover:text-charcoal')}
            >
              {item}
            </button>
          ))}
        </div>
        <Button type="button" size="sm" disabled={exportDisabled} onClick={onExport} icon={<ExportIcon aria-hidden="true" className="size-4" />} className="flex-1 sm:flex-none">
          {exportLabel}
        </Button>
      </div>
    </PanelCard>
  );
}
