// Import the helper that reads a moment on the clock of the gym.
import { splitGymMoment } from './buildSessionChange';

// Keep the sessions that match the search text, the status and the day range; an empty filter keeps everything.
// The backend applies the same filters; this check keeps the list correct when an answer arrives unfiltered.
// Every word of the search must appear in the member, the e-mail, the focus or the notes; both days of the range are included.
export function filterCoachSessions(sessions, { q = '', status = '', from = '', to = '' } = {}) {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return sessions.filter((session) => {
    if (status && session.status !== status) return false;
    if (from || to) {
      const { date } = splitGymMoment(session.scheduledAt);
      if (from && (!date || date < from)) return false;
      if (to && (!date || date > to)) return false;
    }
    if (words.length === 0) return true;
    const haystack = [session.memberName, session.memberEmail, session.focusArea, session.notes].join(' ').toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}
