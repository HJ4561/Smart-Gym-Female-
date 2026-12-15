// Import shared pieces.
import ProgressMeter from '../member-shared/ProgressMeter';
// Import texts and helpers.
import { memberLayoutText } from '../../data/member/layout';
import { cn } from '../../utils/cn';

// Small card at the bottom of the sidebar that shows whether the facility is online and how full it is.
export default function FacilityStatusCard({ facility, collapsed = false }) {
  // Show a quiet placeholder while the status is loading or unavailable.
  const online = facility?.status === 'online';
  const capacity = facility?.capacityPercent ?? 0;

  // Name of the state, used by the dot of the collapsed sidebar.
  const stateLabel = `${memberLayoutText.facilityTitle} ${online ? memberLayoutText.facilityOnline : memberLayoutText.facilityOffline}`;

  // Render the status row, the capacity row and the meter; a collapsed sidebar on large screens shows only the status dot.
  return (
    <>
    {collapsed && (
      <div role="img" aria-label={stateLabel} title={stateLabel} className="mx-auto hidden size-9 place-items-center rounded-full bg-white/10 lg:grid">
        <span aria-hidden="true" className={cn('size-2 rounded-full', online ? 'bg-emerald-400' : 'bg-white/30')} />
      </div>
    )}
    <div className={cn('flex flex-col gap-2 rounded-2xl bg-white/10 p-3', collapsed && 'lg:hidden')}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-white/90">{memberLayoutText.facilityTitle}</span>
        <span className="flex items-center gap-1.5 text-[11px] text-white/65">
          <span aria-hidden="true" className={cn('size-1.5 rounded-full', online ? 'bg-emerald-400' : 'bg-white/30')} />
          {online ? memberLayoutText.facilityOnline : memberLayoutText.facilityOffline}
        </span>
      </div>
      <div className="flex items-center justify-between text-[11px] text-white/65">
        <span>{memberLayoutText.capacityLabel}</span>
        <span className="font-bold text-white/90">{facility ? `${capacity}%` : '–'}</span>
      </div>
      <ProgressMeter value={capacity} label={memberLayoutText.capacityLabel} onDark />
    </div>
    </>
  );
}
