// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts.
import { adminStaffText } from '../../data/admin/staff';

// Five compact tiles: headcount, people on shift, on leave, without hours and the average tenure.
export default function StaffStats({ stats }) {
  // Read the texts and icons of the tiles.
  const { label, team, onShift, onLeave, hoursNotSet, tenure } = adminStaffText.stats;
  const { warningIcon: WarningIcon } = hoursNotSet;

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
      <Reveal from="up" distance={30} duration={0.6}>
        <StatCard label={team.label} icon={team.icon} value={stats.total} caption={stats.suspended > 0 ? `${stats.suspended} ${team.suspendedSuffix}` : team.caption} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.06}>
        <StatCard label={onShift.label} icon={onShift.icon} value={stats.onShiftNow} caption={onShift.caption} className="h-full bg-gold-soft/70" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.12}>
        <StatCard label={onLeave.label} icon={onLeave.icon} value={stats.onLeave} caption={onLeave.caption} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.18}>
        <StatCard
          label={hoursNotSet.label}
          icon={hoursNotSet.icon}
          value={stats.hoursNotSet}
          caption={
            stats.hoursNotSet > 0 ? (
              <span className="flex items-center gap-1 font-semibold text-amber-700">
                <WarningIcon aria-hidden="true" className="size-3.5 shrink-0" />
                {hoursNotSet.caption}
              </span>
            ) : undefined
          }
          className="h-full"
        />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.24}>
        <StatCard label={tenure.label} icon={tenure.icon} value={stats.averageTenureYears} unit={tenure.unit} caption={tenure.caption} className="h-full" />
      </Reveal>
    </section>
  );
}
