// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
import ProgressMeter from '../member-shared/ProgressMeter';
// Import texts and constants.
import { adminDashboardText } from '../../data/admin/dashboard';
import { ADMIN_ROUTES } from '../../constants/routes';

// Tone of the status pill for every load status of a facility; an unknown status stays neutral.
const statusTones = { optimal: 'success', quiet: 'success', elevated: 'warning', busy: 'warning', critical: 'danger', full: 'danger' };

// Card with the live load of the gym: the overall occupancy, one block for every facility and a link to the facility settings.
export default function FacilityLoadCard({ facility, checkInsToday }) {
  // Read the texts of the card.
  const { eyebrow, title, nodesSuffix, visitsSuffix, visitsLabel, occupancyLabel, utilizationSuffix, noAreas, manageLabel, manageIcon: ManageIcon } = adminDashboardText.facility;
  const hasAreas = facility.areas.length > 0;

  // Render the heading, the overall box, the facilities and the button.
  return (
    <Reveal from="right" distance={50} duration={0.7} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
          {facility.status && <StatusPill tone={statusTones[facility.status.toLowerCase()] ?? 'neutral'}>{facility.status}</StatusPill>}
        </div>
        <div className="-mt-1.5">
          <h2 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h2>
          <p className="text-[11px] text-muted">
            {hasAreas && `${facility.nodeCount} ${nodesSuffix} · `}
            {checkInsToday} {visitsSuffix}
          </p>
        </div>

        {/* Overall occupancy: people inside against the capacity of the whole gym. */}
        <div className="flex flex-col gap-1.5 rounded-xl bg-gold-soft/70 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-deep">{occupancyLabel}</p>
          <p className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold leading-none">{facility.current}</span>
            <span className="text-xs font-semibold text-muted">/ {facility.capacity}</span>
          </p>
          <ProgressMeter value={facility.percent} label={occupancyLabel} />
          <p className="text-[10px] text-muted">
            {facility.percent}% {utilizationSuffix}
          </p>
        </div>

        {/* One block per facility, also for a facility whose capacity is not configured yet. */}
        {hasAreas ? (
          <ul className="flex flex-col gap-2">
            {facility.areas.map((area) => (
              <li key={area.id} className="flex min-w-0 flex-col gap-1.5 rounded-xl bg-alabaster/70 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-[11.5px] font-bold" title={area.name}>
                    {area.name}
                  </span>
                  {area.level && <StatusPill tone={statusTones[area.level] ?? 'neutral'}>{area.level}</StatusPill>}
                </div>
                <div className="flex items-baseline justify-between gap-2 text-[11px]">
                  <span>
                    <span className="text-base font-extrabold leading-none">{area.current}</span>
                    <span className="font-semibold text-muted"> / {area.capacity}</span>
                  </span>
                  <span className="font-bold text-muted">{area.percent}%</span>
                </div>
                <ProgressMeter value={area.percent} label={area.name} />
                <p className="text-[10px] text-muted">
                  {area.visitsToday} {visitsLabel}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[11px] text-muted">{noAreas}</p>
        )}

        <Button to={ADMIN_ROUTES.FACILITIES} variant="dark" size="sm" icon={<ManageIcon aria-hidden="true" className="size-4" />} className="mt-auto w-full uppercase tracking-wider">
          {manageLabel}
        </Button>
      </PanelCard>
    </Reveal>
  );
}
