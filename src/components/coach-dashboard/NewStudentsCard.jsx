// Import shared pieces.
import { Link } from 'react-router-dom';
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
// Import texts, constants and helpers.
import { coachDashboardText } from '../../data/coach/dashboard';
import { COACH_ROUTES } from '../../constants/routes';
import { formatDate } from '../../utils/formatDate';

// Pattern of the calendar date at the start of a date or date-time text.
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}/;

// Format the day of an enrolment; an unreadable date gives an empty text.
function formatEnrolledDay(value) {
  const day = DATE_PATTERN.exec(value)?.[0];
  if (!day) return '';
  const text = formatDate(day);
  return text === 'Invalid Date' ? '' : text;
}

// Card with the newest students of the coach: "{member} joined {course}" with the date of up to six enrolments, and the link to the students page.
export default function NewStudentsCard({ students }) {
  // Read the texts of the card.
  const { title, emptyMessage, linkLabel, joinedWord, maxItems } = coachDashboardText.students;
  // Only the newest enrolments are shown.
  const shown = students.slice(0, maxItems);

  // Render the heading, the rows or the empty text, and the link.
  return (
    <Reveal from="up" distance={30} duration={0.6} delay={0.16} className="h-full">
      <PanelCard as="section" aria-label={title} className="flex h-full flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
          <Link to={COACH_ROUTES.STUDENTS} className="text-[10px] font-bold uppercase tracking-wide text-gold-deep underline underline-offset-4 decoration-gold-deep/60 transition-colors hover:decoration-gold-deep">
            {linkLabel}
          </Link>
        </div>
        {shown.length === 0 ? (
          <p className="py-4 text-center text-[11px] text-muted sm:text-xs">{emptyMessage}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-gold-soft/50">
            {shown.map((student, index) => {
              const day = formatEnrolledDay(student.enrolledAt);
              return (
                <li key={`${student.member}-${student.courseId ?? index}-${index}`} className="flex items-center justify-between gap-2 py-2 text-[11px]">
                  <p className="min-w-0 truncate">
                    <span className="font-bold">{student.member}</span> {joinedWord} <span className="font-semibold">{student.course}</span>
                  </p>
                  {day && <span className="shrink-0 text-muted">{day}</span>}
                </li>
              );
            })}
          </ul>
        )}
      </PanelCard>
    </Reveal>
  );
}
