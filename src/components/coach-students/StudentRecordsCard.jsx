// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
// Import texts and helpers.
import { coachStudentDetailText } from '../../data/coach/studentDetail';
import { formatKg } from '../../utils/formatKg';

// Card with the personal records of the student: the exercise, the best weight with its repetitions and the estimated one-repetition maximum.
export default function StudentRecordsCard({ records }) {
  // Read the texts of the card.
  const { title, empty, line } = coachStudentDetailText.records;

  // Render the heading and the rows or the empty text.
  return (
    <PanelCard as="section" aria-label={title} className="flex h-full flex-col gap-2.5">
      <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
      {records.length === 0 ? (
        <p className="py-3 text-[11px] text-muted sm:text-xs">{empty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-gold-soft/50">
          {records.map((record, index) => (
            <li key={`${record.exercise}-${index}`} className="flex flex-col gap-0.5 py-2 text-[11px] sm:flex-row sm:items-center sm:justify-between sm:gap-2">
              <p className="min-w-0 font-semibold [overflow-wrap:anywhere]">{record.exercise}</p>
              <p className="text-muted sm:text-right">{line(formatKg(record.weight), record.reps, formatKg(record.oneRepMax))}</p>
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}
