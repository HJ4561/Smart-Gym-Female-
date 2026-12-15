// Import React helpers.
import { useEffect } from "react";
// Import the router link and the bell icon.
import { Link } from "react-router-dom";
import { MdNotificationsNone } from "react-icons/md";
// Import shared pieces.
import Spinner from "../ui/Spinner";
// Import hooks, data, constants and helpers.
import { useDismissibleMenu } from "../../hooks/useDismissibleMenu";
import { useMemberNotifications } from "../../hooks/useMemberNotifications";
import { adminLayoutText } from "../../data/admin/layout";
import { adminInsightsText } from "../../data/admin/insights";
import { notificationsText } from "../../data/member/notifications";
import { formatRelativeTime } from "../../utils/formatRelativeTime";
import { resolveAdminPath } from "../../utils/resolveAdminPath";
import { ADMIN_ROUTES } from "../../constants/routes";
import {
  topbarButtonClass,
  topbarPanelClass,
} from "../../constants/topbarStyles";
import { cn } from "../../utils/cn";

// Look of one row of the dropdown: used by notifications and by items that need attention.
const rowClass =
  "flex items-start gap-2.5 px-3 py-2.5 transition-colors hover:bg-alabaster focus-visible:bg-alabaster";

// Bell button of the top bar with a dropdown that previews the latest notifications, lists the work that needs attention and links to the notification centre.
export default function AdminNotificationsMenu({ alertTotal, alerts }) {
  // Read the shared notifications and the actions that change them.
  const { items, unreadCount, loading, error, refresh, markRead, markAllRead } =
    useMemberNotifications();
  // Own the open state of the dropdown.
  const { open, toggle, close, containerRef } = useDismissibleMenu();
  // Read the texts of the bell and of the dropdown.
  const { alertsLabel, alertsOverflow, notificationsMenu } = adminLayoutText;
  const {
    title,
    newSuffix,
    markAllLabel,
    markAllIcon: MarkAllIcon,
    newHeading,
    emptyMessage,
    errorMessage,
    attentionHeading,
    attentionEmptyMessage,
    viewAllLabel,
    viewAllIcon: ViewAllIcon,
    previewCount,
    newListLabel,
    attentionListLabel,
    refreshIntervalMs,
  } = notificationsMenu;
  // Texts and icons of the items that need attention are shared with the insights page.
  const { icons: attentionIcons, fallbackIcon: FallbackIcon } =
    adminInsightsText.attention;

  // The badge counts the unread notifications together with the work that waits for the staff.
  const badgeTotal = alertTotal + unreadCount;
  // Only the latest notifications are previewed.
  const preview = items.slice(0, previewCount);
  // The first load shows a spinner; later refreshes keep the list on screen.
  const firstLoad = loading && items.length === 0;

  // Reload the notifications quietly every minute while the tab is visible and once more when the tab becomes visible again.
  useEffect(() => {
    // Reload only while the tab is on screen.
    const reloadWhenVisible = () => {
      if (!document.hidden) refresh();
    };
    const timer = setInterval(reloadWhenVisible, refreshIntervalMs);
    document.addEventListener("visibilitychange", reloadWhenVisible);
    // Stop the timer and the listener when the bar unmounts.
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", reloadWhenVisible);
    };
  }, [refresh, refreshIntervalMs]);

  // Open or close the dropdown; opening it reloads the notifications so the list is current.
  const handleToggle = () => {
    if (!open) refresh();
    toggle();
  };

  // Mark the opened notification as read and close the dropdown.
  const handleOpenNotification = (notificationId) => {
    markRead(notificationId);
    close();
  };

  // Render the bell and, when open, the dropdown.
  return (
    <div ref={containerRef} className="sm:relative">
      <button
        type="button"
        aria-label={`${alertsLabel}: ${badgeTotal}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={handleToggle}
        className={topbarButtonClass}
      >
        <MdNotificationsNone aria-hidden="true" />
        {/* The badge is hidden at zero and shows a capped text for large totals; the accessible name keeps the exact number. */}
        {badgeTotal > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[9px] font-bold leading-4 text-charcoal"
          >
            {badgeTotal > 99 ? alertsOverflow : badgeTotal}
          </span>
        )}
      </button>

      {open && (
        <div
          className={cn(
            topbarPanelClass,
            "flex max-h-[calc(100vh-4.5rem)] flex-col sm:w-96",
          )}
        >
          {/* Heading with the unread count and the mark all button. */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-gold-soft/70 px-3 py-2.5">
            <p className="flex items-center gap-1.5 whitespace-nowrap text-xs font-extrabold uppercase tracking-wider">
              {title}
              {unreadCount > 0 && (
                <span className="rounded-full bg-gold-soft px-1.5 py-px text-[9.5px] font-bold normal-case tracking-normal text-gold-dark">
                  {unreadCount} {newSuffix}
                </span>
              )}
            </p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[10px] font-bold uppercase tracking-wide text-gold-deep hover:underline"
              >
                <MarkAllIcon aria-hidden="true" className="size-3.5" />
                {markAllLabel}
              </button>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {/* Latest notifications, or the loading, error and empty states. */}
            <p className="px-3 pb-1 pt-2.5 text-[10px] font-extrabold uppercase tracking-wider text-muted">
              {newHeading}
            </p>
            {firstLoad && (
              <div className="grid place-items-center py-6 text-gold">
                <Spinner className="size-5" />
              </div>
            )}
            {!firstLoad && error && items.length === 0 && (
              <p className="px-3 py-4 text-center text-[11px] text-muted">
                {errorMessage}
              </p>
            )}
            {!firstLoad && !error && items.length === 0 && (
              <p className="px-3 py-4 text-center text-[11px] text-muted">
                {emptyMessage}
              </p>
            )}
            {preview.length > 0 && (
              <ul
                role="menu"
                aria-label={newListLabel}
                className="divide-y divide-gold-soft/50"
              >
                {preview.map((item) => {
                  // Look up the icon that belongs to the kind of notification.
                  const Icon = notificationsText.kinds[item.kind].icon;
                  // Render one row; unread rows are tinted and carry a gold dot.
                  return (
                    <li key={item.id} role="none">
                      <Link
                        to={item.actionPath || ADMIN_ROUTES.NOTIFICATIONS}
                        role="menuitem"
                        onClick={() => handleOpenNotification(item.id)}
                        className={cn(
                          rowClass,
                          item.unread && "bg-alabaster/60",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="grid size-8 shrink-0 place-items-center rounded-lg bg-gold-soft text-base text-gold-dark"
                        >
                          <Icon />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-extrabold">
                            {item.title}
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug text-muted">
                            {item.message}
                          </span>
                          <span className="mt-1 block text-[10px] font-semibold text-muted/80">
                            {formatRelativeTime(item.minutesAgo)}
                          </span>
                        </span>
                        {/* Gold dot that marks an unread notification. */}
                        {item.unread && (
                          <span
                            role="img"
                            aria-label={notificationsText.feed.unreadLabel}
                            className="mt-1.5 size-2 shrink-0 rounded-full bg-gold"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Work that waits for the staff; every row opens the page that solves it. */}
            <p className="border-t border-gold-soft/70 px-3 pb-1 pt-2.5 text-[10px] font-extrabold uppercase tracking-wider text-muted">
              {attentionHeading}
            </p>
            {alerts.length === 0 ? (
              <p className="px-3 py-4 text-center text-[11px] text-muted">
                {attentionEmptyMessage}
              </p>
            ) : (
              <ul
                role="menu"
                aria-label={attentionListLabel}
                className="divide-y divide-gold-soft/50"
              >
                {alerts.map((alert, index) => {
                  // Pick the icon the backend names, or the neutral icon for a name that is not known.
                  const Icon = attentionIcons[alert.icon] ?? FallbackIcon;
                  // Only an address that opens a real admin page becomes a link.
                  const path = resolveAdminPath(alert.path);
                  const content = (
                    <>
                      <span
                        aria-hidden="true"
                        className="grid size-8 shrink-0 place-items-center rounded-lg bg-alabaster text-base text-gold-dark"
                      >
                        <Icon />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-extrabold">
                          {alert.title}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug text-muted">
                          {alert.message}
                        </span>
                      </span>
                      {alert.count > 0 && (
                        <span className="mt-0.5 shrink-0 text-[11px] font-extrabold text-gold-deep">
                          {alert.count}
                        </span>
                      )}
                    </>
                  );
                  return (
                    <li key={alert.key || index} role="none">
                      {path ? (
                        <Link
                          to={path}
                          role="menuitem"
                          onClick={close}
                          className={rowClass}
                        >
                          {content}
                        </Link>
                      ) : (
                        <div className={rowClass}>{content}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Link to the full notification centre. */}
          <Link
            to={ADMIN_ROUTES.NOTIFICATIONS}
            onClick={close}
            className="flex shrink-0 items-center justify-center gap-1.5 border-t border-gold-soft/70 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider text-gold-deep transition-colors hover:bg-alabaster"
          >
            {viewAllLabel}
            <ViewAllIcon aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
