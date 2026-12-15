// Import React helpers.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// Import the API calls, the texts and the model helper.
import { cancelSession, getMySessions } from "../api/trainers.api";
import { trainersText } from "../data/member/trainers";
import { splitSessions } from "../utils/buildTrainerModel";

// Load the coaching sessions of the member, keep the previous list while it reloads and run the cancellation of a session.
// The history keeps the latest sessions only; pass historyLimit to keep a different number.
// A failed load never throws into the page: the list stays as it was and the error is reported, so the section can simply stay hidden.
export function useTrainerSessions({ historyLimit } = {}) {
  // Sessions, loading flag and error of the last load.
  const [state, setState] = useState({
    sessions: [],
    loading: true,
    error: null,
  });
  // Counter that is increased to load the list again.
  const [attempt, setAttempt] = useState(0);
  // Identifier of the session that is being cancelled and the failure of the last cancellation.
  const [cancellingId, setCancellingId] = useState(null);
  const [cancelError, setCancelError] = useState(null);
  // Identifiers with a cancellation in flight, so a second press for the same session is ignored.
  const cancelling = useRef(new Set());

  // Load the sessions whenever the attempt changes; the previous list stays visible meanwhile.
  useEffect(() => {
    const controller = new AbortController();
    setState((current) => ({ ...current, loading: true }));
    getMySessions({ signal: controller.signal })
      .then((sessions) => setState({ sessions, loading: false, error: null }))
      .catch((error) => {
        // A cancelled request must not update the state.
        if (error?.name === "AbortError") return;
        setState((current) => ({ ...current, loading: false, error }));
      });
    return () => controller.abort();
  }, [attempt]);

  // Load the list again.
  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  // Cancel an upcoming session, show it as cancelled at once and then load the list again.
  const cancel = useCallback(
    async (id) => {
      if (cancelling.current.has(id)) return;
      cancelling.current.add(id);
      setCancellingId(id);
      setCancelError(null);
      try {
        const cancelled = await cancelSession(id);
        if (cancelled)
          setState((current) => ({
            ...current,
            sessions: current.sessions.map((session) =>
              session.id === cancelled.id ? cancelled : session,
            ),
          }));
        reload();
      } catch (error) {
        setCancelError({
          id,
          message: error?.detail || trainersText.sessions.cancelError,
        });
      } finally {
        cancelling.current.delete(id);
        setCancellingId(null);
      }
    },
    [reload],
  );

  // Split the sessions into the upcoming ones and the short history.
  const { upcoming, history } = useMemo(
    () => splitSessions(state.sessions, new Date(), historyLimit),
    [state.sessions, historyLimit],
  );

  // Expose the lists, the load state and the cancellation.
  return {
    upcoming,
    history,
    loading: state.loading,
    error: state.error,
    reload,
    cancel,
    cancellingId,
    cancelError,
  };
}
