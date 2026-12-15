// Tell whether the start time of a session has passed; a session without a readable start counts as not started.
// The session is the plain session of the screens, which keeps its start as the text "scheduledAt".
export function isSessionStarted(session, now = new Date()) {
  const start = typeof session?.scheduledAt === 'string' ? Date.parse(session.scheduledAt) : Number.NaN;
  if (Number.isNaN(start)) return false;
  return start <= now.getTime();
}
