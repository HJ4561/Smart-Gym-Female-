// Import shared pieces.
import Reveal from '../ui/Reveal';
import MemberSectionTitle from '../member-shared/MemberSectionTitle';
import PanelCard from '../member-shared/PanelCard';
import VitalCard from './VitalCard';
// Import the texts and helpers.
import { dashboardText } from '../../data/member/dashboard';
import { formatDate } from '../../utils/formatDate';
import { formatPrice } from '../../utils/formatPrice';
import { toLocalIsoDate } from '../../utils/buildDashboardModel';

// Last session snapshot: four tiles with the calories, the volume, the average bar speed and the average effort of the last finished workout.
export default function VitalsSection({ session }) {
  // Read the texts and icons of the section.
  const { icon, eyebrow, title, highlight, emptyMessage, emptyValue, calories, volume, velocity, effort, durationSuffix, setsLabel, repsLabel, velocityNote, effortNote } = dashboardText.snapshot;

  // Build the small pill of the title: the workout name and its local date, left out when the date cannot be read.
  const completedDate = session ? toLocalIsoDate(session.completedAt) : null;
  const pillParts = completedDate ? [session.workoutName, formatDate(completedDate)].filter(Boolean) : [];

  // Describe the four tiles; a missing bar speed or effort is shown as a dash.
  const tiles = session
    ? [
        { id: 'calories', ...calories, value: session.calories, note: `${session.durationMinutes} ${durationSuffix}` },
        { id: 'volume', ...volume, value: formatPrice(session.tonnageKg), note: `${session.totalSets} ${setsLabel} · ${session.totalReps} ${repsLabel}` },
        { id: 'velocity', ...velocity, value: session.avgVelocity === null ? emptyValue : session.avgVelocity.toFixed(2), note: velocityNote },
        { id: 'effort', ...effort, value: session.rpeAvg === null ? emptyValue : session.rpeAvg.toFixed(1), note: effortNote },
      ]
    : [];

  // Render the section title and the four tiles, or the empty message.
  return (
    <section aria-labelledby="vitals-title" className="flex flex-col gap-3">
      <Reveal from="left" distance={40} duration={0.6}>
        <MemberSectionTitle id="vitals-title" eyebrow={eyebrow} eyebrowIcon={icon} title={title} highlight={highlight}>
          {pillParts.length > 0 && (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-charcoal shadow-card">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
              {pillParts.join(' · ')}
            </span>
          )}
        </MemberSectionTitle>
      </Reveal>

      {session ? (
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {tiles.map((tile, index) => (
            <Reveal key={tile.id} from="up" distance={30} duration={0.6} delay={index * 0.08}>
              <VitalCard label={tile.label} icon={tile.icon}>
                <p className="flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold leading-none">{tile.value}</span>
                  {/* The unit is hidden next to a dash, because a unit without a number has no meaning. */}
                  {tile.unit && tile.value !== emptyValue && <span className="text-xs text-muted">{tile.unit}</span>}
                </p>
                <p className="text-[10px] text-muted">{tile.note}</p>
              </VitalCard>
            </Reveal>
          ))}
        </div>
      ) : (
        <Reveal from="up" distance={30} duration={0.6}>
          <PanelCard>
            <p className="text-center text-[11px] text-muted sm:text-xs">{emptyMessage}</p>
          </PanelCard>
        </Reveal>
      )}
    </section>
  );
}
