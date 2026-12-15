// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import ProgressMeter from '../member-shared/ProgressMeter';
// Import texts and helpers.
import { adminDashboardText } from '../../data/admin/dashboard';
import { getLoadLevel } from '../../utils/loadLevel';
import { cn } from '../../utils/cn';

// Colour tone of the pill of every load level.
const levelTone = { critical: 'danger', elevated: 'warning', nominal: 'muted' };

// Compact card of one training zone: name, load level, occupancy in percent and a bar.
export default function ZoneCard({ zone }) {
  // Read the texts of the card.
  const { levelLabels, capacityLabel } = adminDashboardText.zones;
  // Classify the occupancy of the zone.
  const level = getLoadLevel(zone.percent);

  // Render the card.
  return (
    <li className="flex min-w-0 flex-col gap-1.5 rounded-2xl bg-white p-3 shadow-card">
      <div className="flex items-start justify-between gap-1.5">
        <p className="min-w-0 text-[11px] font-bold leading-tight">{zone.name}</p>
        <StatusPill tone={levelTone[level]}>{levelLabels[level]}</StatusPill>
      </div>
      <p className="flex items-baseline gap-1">
        <span className="text-xl font-extrabold leading-none">{zone.percent}%</span>
        <span className="text-[10px] text-muted">{capacityLabel}</span>
      </p>
      <ProgressMeter value={zone.percent} label={`${zone.name} ${capacityLabel}`} className={cn(level === 'critical' && 'meter-alert')} />
    </li>
  );
}
