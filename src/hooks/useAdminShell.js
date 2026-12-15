// Import React helpers.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// Import the session hook, the API calls and the texts.
import { useAuthSession } from "./useAuthSession";
import { getAdminActivity, getAdminAlerts, getApiHealth, getGymNow, getPendingApprovals, markAdminSectionSeen } from "../api/adminShell.api";
import { buildActivity } from "../utils/buildAdminShellModel";
import { adminLayoutText } from "../data/admin/layout";
import { onApprovalsChanged } from "../utils/approvalsEvents";

// Time between two rounds of requests while the browser tab is visible.
const POLL_INTERVAL_MS = 60000;

// Check whether a failure is a cancelled request, which must never change the state.
const isAbort = (error) => error?.name === "AbortError";

// Own the data of the admin frame: the administrator from the session, the live gym counter, the alerts of the bell, the API health and the activity counts of the sidebar.
// The four requests run together when the admin area opens and again every minute while the tab is visible.
export function useAdminShell() {
  // The signed-in staff member comes from the stored session, so no request is needed for the name.
  const session = useAuthSession();
  const user = session?.user;
  // Values loaded from the backend; each one is updated independently of the others.
  const [alertTotal, setAlertTotal] = useState(0);
  const [alertItems, setAlertItems] = useState([]);
  const [gymNow, setGymNow] = useState(null);
  const [api, setApi] = useState(null);
  // Number of approval requests that wait for a decision.
  const [pendingApprovals, setPendingApprovals] = useState(0);
  // New items per section since the administrator last looked; every count starts at zero.
  const [activity, setActivity] = useState(() => buildActivity(null));
  // Controller of the round that is running; a newer round cancels it so an older answer can never overwrite a newer one.
  const roundRef = useRef(null);

  // Start the polling when the frame mounts and stop it when the frame unmounts.
  useEffect(() => {
    // Run one round of the three independent requests.
    const runRound = () => {
      // Cancel the previous round and start a new one.
      roundRef.current?.abort();
      const controller = new AbortController();
      roundRef.current = controller;
      const { signal } = controller;

      // A failed alerts request keeps the last badge value and the last list.
      getAdminAlerts({ signal })
        .then((alerts) => {
          if (signal.aborted) return;
          setAlertTotal(alerts.total);
          setAlertItems(alerts.items);
        })
        .catch(() => {
          // The previous badge value and list stay on screen; there is nothing to change.
        });

      // A failed activity request keeps the last counts and never shows an error.
      getAdminActivity({ signal })
        .then((counts) => {
          if (!signal.aborted) setActivity(counts);
        })
        .catch(() => {
          // The previous counts stay on screen; there is nothing to change.
        });

      // A failed approvals request keeps the last badge value.
      getPendingApprovals({ signal })
        .then((count) => {
          if (!signal.aborted) setPendingApprovals(count);
        })
        .catch(() => {
          // The previous badge value stays on screen; there is nothing to change.
        });

      // A failed heatmap request hides the live counter.
      getGymNow({ signal })
        .then((value) => {
          if (!signal.aborted) setGymNow(value);
        })
        .catch((error) => {
          if (!isAbort(error) && !signal.aborted) setGymNow(null);
        });

      // The health request never rejects for a failure, it reports the backend as offline.
      getApiHealth({ signal })
        .then((health) => {
          if (!signal.aborted) setApi(health);
        })
        .catch((error) => {
          if (!isAbort(error) && !signal.aborted)
            setApi({ status: "offline", responseMs: null });
        });
    };

    // First round as soon as the admin area opens.
    runRound();
    // One interval repeats the round; it does nothing while the tab is hidden.
    const timer = setInterval(() => {
      if (!document.hidden) runRound();
    }, POLL_INTERVAL_MS);
    // When the tab becomes visible again the figures are refreshed once at once.
    const handleVisibility = () => {
      if (!document.hidden) runRound();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    // A decision made on the approvals page refreshes the badge at once.
    const stopListening = onApprovalsChanged(() => {
      getPendingApprovals()
        .then(setPendingApprovals)
        .catch(() => {
          // The next round brings the real value.
        });
    });

    // Stop the timer and the listener and cancel the running requests.
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
      stopListening();
      roundRef.current?.abort();
    };
  }, []);

  // Mark a section as seen: its count becomes zero at once and the backend is told once; a failure of that call is ignored.
  const markSeen = useCallback((key) => {
    setActivity((current) => (current[key] ? { ...current, [key]: 0 } : current));
    markAdminSectionSeen(key).catch(() => {
      // The count was already cleared on screen; the next round brings the real value.
    });
  }, []);

  // Name and role of the administrator: the full name, or the e-mail address when no name is stored.
  const admin = useMemo(
    () => ({
      name: user?.full_name?.trim() || user?.email || "",
      role: adminLayoutText.roleLabels[user?.role] ?? "",
    }),
    [user],
  );

  // The frame data is also exposed under "data" so the layout can read it like any other loaded resource.
  return useMemo(() => {
    const shell = { admin, gymNow, unreadAlerts: alertTotal, alertItems, api, activity, pending: { approvals: pendingApprovals } };
    return { ...shell, data: shell, markSeen };
  }, [admin, gymNow, alertTotal, alertItems, api, activity, pendingApprovals, markSeen]);
}
