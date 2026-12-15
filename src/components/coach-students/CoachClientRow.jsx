// Import shared pieces.
import InitialsBadge from '../admin-shared/InitialsBadge';
import StudentNameLink from './StudentNameLink';
// Import texts.
import { coachStudentsText } from '../../data/coach/students';

// One member who booked 1-on-1 sessions with the coach, as a card: initials, name (a link to the page of the student), email and a coloured chip with the numbers of booked and completed sessions.
export default function CoachClientRow({ client }) {
  // Read the texts and the icons of the row.
  const { row } = coachStudentsText;
  const { sessions: SessionsIcon, email: EmailIcon } = row.icons;

  // Render the card.
  return (
    <li className="relative flex flex-col gap-2.5 rounded-2xl border-l-4 border-sky-400 bg-white p-3 text-[11px] shadow-card transition-shadow duration-200 hover:shadow-card-hover">
      <div className="flex min-w-0 items-center gap-2.5">
        <InitialsBadge name={client.name} className="size-10 bg-linear-to-br from-sky-200 to-sky-50 text-xs text-sky-900" />
        <div className="min-w-0 flex-1">
          <StudentNameLink memberId={client.memberId} name={client.name} />
          <p className="mt-0.5 flex items-center gap-1 text-muted">
            <EmailIcon aria-hidden="true" className="size-3.5 shrink-0 text-sky-600" />
            <span className="min-w-0 break-all">{client.email}</span>
          </p>
        </div>
      </div>
      <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700">
        <SessionsIcon aria-hidden="true" className="size-3.5" />
        {row.clientLine(client.sessions, client.completed)}
      </p>
    </li>
  );
}
