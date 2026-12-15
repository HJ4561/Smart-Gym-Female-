// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
import FilterChip from '../ui/FilterChip';
// Import texts.
import { adminReportsText } from '../../data/admin/reports';
import { toIsoDate } from '../../utils/reportPeriods';

// Shared look of the two date fields.
const dateClass = 'h-8 min-w-0 flex-1 bg-transparent text-xs font-semibold focus:outline-none';

// Card with the period presets and the two date fields that every report uses.
export default function PeriodCard({ center }) {
  // Read the texts and the icon of the card.
  const { label, presets, presetsLabel, fromLabel, toLabel, applyLabel, icon: CalendarIcon } = adminReportsText.period;
  const today = toIsoDate(new Date());

  // Render the presets on the left and the dates on the right.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{label}</p>
          <div role="group" aria-label={presetsLabel} className="flex flex-wrap gap-1.5">
            {presets.map((item) => (
              <FilterChip key={item.id} active={center.preset === item.id} onClick={() => center.choosePreset(item.id)} className="uppercase tracking-wide">
                {item.label}
              </FilterChip>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 rounded-2xl bg-alabaster p-2 sm:flex-row sm:items-center">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-3">
            <span className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{fromLabel}</span>
            <input type="date" max={today} value={center.range.from} onChange={(event) => center.changeDate('from', event.target.value)} className={dateClass} />
            <CalendarIcon aria-hidden="true" className="size-4 shrink-0 text-muted" />
          </label>
          <span aria-hidden="true" className="hidden text-muted sm:inline">
            —
          </span>
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-3">
            <span className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{toLabel}</span>
            <input type="date" max={today} value={center.range.to} onChange={(event) => center.changeDate('to', event.target.value)} className={dateClass} />
            <CalendarIcon aria-hidden="true" className="size-4 shrink-0 text-muted" />
          </label>
          <Button type="button" variant="dark" size="sm" onClick={center.applyRange} className="uppercase tracking-wide">
            {applyLabel}
          </Button>
        </div>
      </PanelCard>
    </Reveal>
  );
}
