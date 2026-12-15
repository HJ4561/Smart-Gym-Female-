// Import shared pieces.
import { Link } from 'react-router-dom';
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
// Import texts, constants and helpers.
import { coachDashboardText } from '../../data/coach/dashboard';
import { coachSessionsText } from '../../data/coach/sessions';
import { COACH_ROUTES } from '../../constants/routes';
import { formatSessionMoment } from '../../utils/formatSessionMoment';
import { humanizeCode } from '../../utils/humanizeCode';

// Card with the next 1-on-1 sessions of the coach: moment, member, focus area and status of up to five sessions, and the link to the whole list.
export default function NextSessionsCard({ sessions }) {
  // Read the texts of the card and the status looks of a session.
  const { title, emptyMessage, linkLabel, minutesSuffix, maxItems } = coachDashboardText.sessions;
  const { statuses } = coachSessionsText;
  // Only the first sessions are shown.
  const shown = sessions.slice(0, maxItems);

  // Render the heading, the rows or the empty text, and the link.
  return (
    <Reveal from="up" distance={30} duration={0.6} className="h-full">
      <PanelCard as="section" aria-label={title} className="flex h-full flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
          <Link to={COACH_ROUTES.SESSIONS} className="text-[10px] font-bold uppercase tracking-wide text-gold-deep underline underline-offset-4 decoration-gold-deep/60 transition-colors hover:decoration-gold-deep">
            {linkLabel}
          </Link>
        </div>
        {shown.length === 0 ? (
          <p className="py-4 text-center text-[11px] text-muted sm:text-xs">{emptyMessage}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-gold-soft/50">
            {shown.map((session, index) => {
              // A status that is not listed shows its readable text on a neutral pill.
              const status = statuses[session.status];
              return (
                <li key={session.id ?? index} className="flex items-center justify-between gap-2 py-2 text-[11px]">
                  <div className="min-w-0">
                    <p className="font-bold">{formatSessionMoment(session.scheduledAt)}</p>
                    <p className="truncate text-muted">
                      {session.memberName}
                      {session.durationMinutes !== null && ` · ${session.durationMinutes} ${minutesSuffix}`}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {session.focusArea && <span className="max-w-[7rem] truncate text-muted">{session.focusArea}</span>}
                    {status ? (
                      <StatusPill tone={status.tone}>{status.label}</StatusPill>
                    ) : (
                      session.status && <StatusPill tone="neutral">{humanizeCode(session.status)}</StatusPill>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </PanelCard>
    </Reveal>
  );
}
