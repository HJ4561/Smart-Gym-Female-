// Import shared pieces.
import StatusPill from "../member-shared/StatusPill";
// Import texts and helpers.
import { trainerDetailText } from "../../data/member/trainerDetail";
import { mySessionsText } from "../../data/member/mySessions";
import { formatSessionMoment } from "../../utils/formatSessionTime";

// Number of sessions that the list shows.
const MAX_SESSIONS = 5;

// The sessions that the member has with this coach, newest first, each with its moment on the gym clock and its status; nothing is shown without a session.
export default function CoachSessionsList({ sessions }) {
  // Read the texts of the list.
  const { yourSessionsTitle, gymTimeNote } = trainerDetailText;
  const { statusLabels, statusTones } = mySessionsText.card;

  // A member without a session with this coach sees no list.
  if (sessions.length === 0) return null;

  // Render the heading and the sessions.
  return (
    <div className="flex flex-col gap-1.5 border-t border-charcoal/10 pt-3">
      <h3 className="text-xs font-extrabold uppercase tracking-wider text-gold-dark">
        {yourSessionsTitle}
      </h3>
      <ul className="flex flex-col gap-1.5">
        {sessions.slice(0, MAX_SESSIONS).map((session) => (
          <li
            key={session.id}
            className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-xl bg-alabaster px-2.5 py-2"
          >
            <span className="text-[11px] font-bold sm:text-xs">
              {formatSessionMoment(session.scheduledAt)}{" "}
              <span className="font-normal text-muted">{gymTimeNote}</span>
            </span>
            <StatusPill tone={statusTones[session.status] ?? "neutral"}>
              {statusLabels[session.status] ?? session.status}
            </StatusPill>
          </li>
        ))}
      </ul>
    </div>
  );
}
