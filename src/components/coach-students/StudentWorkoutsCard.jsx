// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
// Import texts and helpers.
import { coachStudentDetailText } from '../../data/coach/studentDetail';
import { formatIsoDay } from '../../utils/formatIsoDay';
import { formatKg } from '../../utils/formatKg';

// Card with the recent workouts of the student: the name and the day, then the sets, the weight lifted and the minutes.
export default function StudentWorkoutsCard({ workouts }) {
  // Read the texts of the card.
  const { title, empty, line, untitled } = coachStudentDetailText.workouts;

  // Render the heading and the rows or the empty text.
  return (
    <PanelCard as="section" aria-label={title} className="flex h-full flex-col gap-2.5">
      <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
      {workouts.length === 0 ? (
        <p className="py-3 text-[11px] text-muted sm:text-xs">{empty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-gold-soft/50">
          {workouts.map((workout, index) => (
            <li key={workout.id ?? index} className="flex flex-col gap-0.5 py-2 text-[11px] sm:flex-row sm:items-center sm:justify-between sm:gap-2">
              <p className="min-w-0 [overflow-wrap:anywhere]">
                <span className="font-semibold">{workout.name || untitled}</span>
                {formatIsoDay(workout.completedAt) && <span className="text-muted"> · {formatIsoDay(workout.completedAt)}</span>}
              </p>
              <p className="text-muted sm:text-right">{line(workout.sets, formatKg(workout.tonnage), workout.minutes)}</p>
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}
