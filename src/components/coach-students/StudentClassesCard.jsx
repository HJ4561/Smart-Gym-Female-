// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
// Import texts and helpers.
import { coachStudentDetailText } from '../../data/coach/studentDetail';
import { humanizeCode } from '../../utils/humanizeCode';

// Tone of the pill of a class enrolment: an enrolled or booked place is positive, a cancelled one is quiet and every other status is neutral.
const STATUS_TONES = { enrolled: 'success', booked: 'success', cancelled: 'muted', waitlist: 'warning' };

// Card with the classes of the coach in which the student is enrolled: the class with its day and start time, and the status of the place.
export default function StudentClassesCard({ classes }) {
  // Read the texts of the card.
  const { title, empty } = coachStudentDetailText.classes;
  const { days } = coachStudentDetailText;

  // Render the heading and the rows or the empty text.
  return (
    <PanelCard as="section" aria-label={title} className="flex h-full flex-col gap-2.5">
      <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
      {classes.length === 0 ? (
        <p className="py-3 text-[11px] text-muted sm:text-xs">{empty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-gold-soft/50">
          {classes.map((item, index) => (
            <li key={item.id ?? index} className="flex items-center justify-between gap-2 py-2 text-[11px]">
              <p className="min-w-0 [overflow-wrap:anywhere]">
                <span className="font-semibold">{item.name}</span>
                <span className="text-muted"> · {[item.day === null ? '' : days[item.day].long, item.startTime].filter(Boolean).join(' ')}</span>
              </p>
              {item.status && <StatusPill tone={STATUS_TONES[item.status] ?? 'neutral'}>{humanizeCode(item.status)}</StatusPill>}
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}
