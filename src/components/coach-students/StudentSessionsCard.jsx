// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
// Import texts and helpers.
import { coachStudentDetailText } from '../../data/coach/studentDetail';
import { coachSessionsText } from '../../data/coach/sessions';
import { formatSessionMoment } from '../../utils/formatSessionMoment';
import { humanizeCode } from '../../utils/humanizeCode';

// Status pill of a session; a status that is not listed shows its readable text on a neutral pill.
function SessionStatus({ status }) {
  const entry = coachSessionsText.statuses[status];
  if (entry) return <StatusPill tone={entry.tone}>{entry.label}</StatusPill>;
  return status ? <StatusPill tone="neutral">{humanizeCode(status)}</StatusPill> : null;
}

// Card with the 1-on-1 sessions of the student: the moment on the clock of the gym, the focus and the status.
export default function StudentSessionsCard({ sessions }) {
  // Read the texts of the card.
  const { title, empty } = coachStudentDetailText.sessions;

  // Render the heading and the rows or the empty text.
  return (
    <PanelCard as="section" aria-label={title} className="flex h-full flex-col gap-2.5">
      <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
      {sessions.length === 0 ? (
        <p className="py-3 text-[11px] text-muted sm:text-xs">{empty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-gold-soft/50">
          {sessions.map((session, index) => (
            <li key={session.id ?? index} className="flex items-center justify-between gap-2 py-2 text-[11px]">
              <p className="min-w-0 font-semibold">{formatSessionMoment(session.scheduledAt)}</p>
              {session.focusArea && <p className="min-w-0 flex-1 text-muted [overflow-wrap:anywhere]">{session.focusArea}</p>}
              <SessionStatus status={session.status} />
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}
