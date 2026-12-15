// Import React helpers.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// Import the shared loader, the context, the API calls and the texts.
import { useRefreshableResource } from "../hooks/useRefreshableResource";
import { MemberNotificationsContext } from "./memberNotifications.context";
import {
  deleteNotification,
  getMemberNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../api/memberNotifications.api";
import { notificationsText } from "../data/member/notifications";

// Nothing is loaded yet: no notifications and no unread count.
const EMPTY_STATE = { items: [], unreadCount: 0 };

// Load the notifications once for a whole area and expose them, together with the actions that change them.
// The loader decides which pages a notification may open; it defaults to the member portal and must be a stable function.
// Every action updates the screen and the unread count first, then calls the server, and restores both when the server refuses.
export default function MemberNotificationsProvider({
  children,
  loader = getMemberNotifications,
}) {
  // Request the notifications from the API layer; refresh loads them again without a loading flash.
  const { data, loading, error, reload, refresh } =
    useRefreshableResource(loader);
  // Local copy of the list and the count, so the screen changes immediately.
  const [state, setState] = useState(EMPTY_STATE);
  // The same copy in a ref, so an action always starts from the latest state even before the next render.
  const latestRef = useRef(EMPTY_STATE);
  // Message shown above the feed when an action failed.
  const [actionError, setActionError] = useState("");

  // Replace the local copy.
  const apply = useCallback((next) => {
    latestRef.current = next;
    setState(next);
  }, []);

  // An answer of the server replaces the local copy.
  useEffect(() => {
    if (data) apply(data);
  }, [data, apply]);

  // Run an optimistic change: show it, call the server and put the previous state back when the call fails.
  const runAction = useCallback(
    async (next, call) => {
      const previous = latestRef.current;
      setActionError("");
      apply(next);
      try {
        await call();
      } catch (failure) {
        if (failure?.name === "AbortError") return;
        apply(previous);
        setActionError(notificationsText.actionErrorMessage);
      }
    },
    [apply],
  );

  // Mark one notification as read; a notification that is already read needs no request.
  const markRead = useCallback(
    (notificationId) => {
      const { items, unreadCount } = latestRef.current;
      const target = items.find((item) => item.id === notificationId);
      if (!target?.unread) return Promise.resolve();
      return runAction(
        {
          items: items.map((item) =>
            item.id === notificationId ? { ...item, unread: false } : item,
          ),
          unreadCount: Math.max(0, unreadCount - 1),
        },
        () => markNotificationRead(notificationId),
      );
    },
    [runAction],
  );

  // Mark every notification as read.
  const markAllRead = useCallback(() => {
    const { items } = latestRef.current;
    return runAction(
      {
        items: items.map((item) => ({ ...item, unread: false })),
        unreadCount: 0,
      },
      () => markAllNotificationsRead(),
    );
  }, [runAction]);

  // Delete one notification; deleting an unread one lowers the count.
  const remove = useCallback(
    (notificationId) => {
      const { items, unreadCount } = latestRef.current;
      const target = items.find((item) => item.id === notificationId);
      if (!target) return Promise.resolve();
      return runAction(
        {
          items: items.filter((item) => item.id !== notificationId),
          unreadCount: target.unread
            ? Math.max(0, unreadCount - 1)
            : unreadCount,
        },
        () => deleteNotification(notificationId),
      );
    },
    [runAction],
  );

  // Hide the error line.
  const clearActionError = useCallback(() => setActionError(""), []);

  // Build the shared value only when something it contains has changed.
  const value = useMemo(
    () => ({
      loader,
      items: state.items,
      unreadCount: state.unreadCount,
      loading,
      error,
      reload,
      refresh,
      markRead,
      markAllRead,
      remove,
      actionError,
      clearActionError,
    }),
    [
      loader,
      state,
      loading,
      error,
      reload,
      refresh,
      markRead,
      markAllRead,
      remove,
      actionError,
      clearActionError,
    ],
  );

  // Provide the value to every component below.
  return (
    <MemberNotificationsContext.Provider value={value}>
      {children}
    </MemberNotificationsContext.Provider>
  );
}
