// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import ProgressMeter from '../member-shared/ProgressMeter';
import InitialsBadge from '../admin-shared/InitialsBadge';
import StudentNameLink from './StudentNameLink';
// Import texts and helpers.
import { coachStudentsText } from '../../data/coach/students';
import { formatDate } from '../../utils/formatDate';
import { humanizeCode } from '../../utils/humanizeCode';
import { cn } from '../../utils/cn';

// Format the day of an enrolment moment such as "2026-10-20T10:00:00Z"; an unreadable value gives an empty text.
const formatSince = (value) => (/^\d{4}-\d{2}-\d{2}/.test(value) ? formatDate(value.slice(0, 10)) : '');

// One member who follows a course of the coach, as a card: a coloured edge by state, initials, name (a link to the page of the student), course and start date, the progress bar with its text and percentage, and the status pill.
export default function CoachEnrolmentRow({ enrolment }) {
  // Read the texts and the icons of the row.
  const { row } = coachStudentsText;
  const { course: CourseIcon } = row.icons;
  const progressText = enrolment.completed ? row.completed : row.progress(enrolment.completedDays, enrolment.totalDays);
  const state = enrolment.completed ? 'completed' : enrolment.status && enrolment.status !== 'active' ? 'other' : 'active';
  const percent = Math.round(Number(enrolment.progress) || 0);

  // Render the card.
  return (
    <li className={cn('relative flex flex-col gap-2.5 rounded-2xl border-l-4 bg-white p-3 text-[11px] shadow-card transition-shadow duration-200 hover:shadow-card-hover', row.accents[state])}>
      <div className="flex min-w-0 items-center gap-2.5">
        <InitialsBadge name={enrolment.name} className="size-10 bg-linear-to-br from-gold to-gold-soft text-xs" />
        <div className="min-w-0 flex-1">
          <StudentNameLink memberId={enrolment.memberId} name={enrolment.name} />
          <p className="mt-0.5 flex items-center gap-1 text-muted">
            <CourseIcon aria-hidden="true" className="size-3.5 shrink-0 text-gold-deep" />
            <span className="min-w-0">{row.course(enrolment.course, formatSince(enrolment.enrolledAt))}</span>
          </p>
        </div>
        {enrolment.status && enrolment.status !== 'active' && <StatusPill tone={state === 'completed' ? 'success' : 'neutral'}>{humanizeCode(enrolment.status)}</StatusPill>}
      </div>
      <div className="flex flex-col gap-1 rounded-xl bg-alabaster/60 p-2">
        <ProgressMeter value={enrolment.progress} label={row.progressLabel(enrolment.name)} className="w-full" />
        <div className="flex items-center justify-between gap-2">
          <p className={cn('font-semibold', row.progressTones[state === 'completed' ? 'completed' : 'active'])}>{progressText}</p>
          <p className="font-extrabold">{percent}%</p>
        </div>
      </div>
    </li>
  );
}
