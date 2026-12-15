// Import the router link and the bell icon.
import { Link } from "react-router-dom";
import { MdNotificationsNone } from "react-icons/md";
// Import shared pieces.
import Spinner from "../ui/Spinner";
// Import hooks, data, constants and helpers.
import { useDismissibleMenu } from "../../hooks/useDismissibleMenu";
import { useMemberNotifications } from "../../hooks/useMemberNotifications";
import { memberLayoutText } from "../../data/member/layout";
import { notificationsText } from "../../data/member/notifications";
import { formatRelativeTime } from "../../utils/formatRelativeTime";
import { MEMBER_ROUTES } from "../../constants/routes";
import {
  topbarButtonClass,
  topbarPanelClass,
} from "../../constants/topbarStyles";
import { cn } from "../../utils/cn";
import { t as tr } from '../../i18n/translate';

// Bell button of the top bar with a dropdown that previews the latest notifications and links to the full notification centre.
// The optional "viewAllPath" is the notification centre that the "View all" link and a notification without an action open; it defaults to the member page.
export default function NotificationsMenu({ viewAllPath = MEMBER_ROUTES.NOTIFICATIONS }) {
  // Read the shared notifications and the actions that change them.
  const { items, unreadCount, loading, error, markRead, markAllRead } =
    useMemberNotifications();
  // Own the open state of the dropdown.
  const { open, toggle, close, containerRef } = useDismissibleMenu();
  // Read the texts of the dropdown.
  const {
    title,
    newSuffix,
    markAllLabel,
    markAllIcon: MarkAllIcon,
    viewAllLabel,
    viewAllIcon: ViewAllIcon,
    emptyMessage,
    errorMessage,
    previewCount,
    listLabel,
  } = memberLayoutText.notificationsMenu;
  // Only the latest notifications are previewed.
  const preview = items.slice(0, previewCount);
  // The first load shows a spinner; later refreshes keep the list on screen.
  const firstLoad = loading && items.length === 0;

  // Mark the opened notification as read and close the dropdown.
  const handleOpen = (notificationId) => {
    markRead(notificationId);
    close();
  };

  // Render the bell and, when open, the dropdown.
  return (
    <div ref={containerRef} className="sm:relative">
      <button
        type="button"
        aria-label={tr(`${memberLayoutText.notificationsLabel}: ${unreadCount} unread`)}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className={topbarButtonClass}
      >
        <MdNotificationsNone aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[9px] font-bold leading-4 text-charcoal"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className={cn(topbarPanelClass, "sm:w-80")}>
          {/* Heading with the unread count and the mark all button. */}
          <div className="flex items-center justify-between gap-2 border-b border-gold-soft/70 px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider">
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
                className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-gold-deep hover:underline"
              >
                <MarkAllIcon aria-hidden="true" className="size-3.5" />
                {markAllLabel}
              </button>
            )}
          </div>

          {/* Latest notifications, or the loading, error and empty states. */}
          {firstLoad && (
            <div className="grid place-items-center py-8 text-gold">
              <Spinner className="size-5" />
            </div>
          )}
          {!firstLoad && error && items.length === 0 && (
            <p className="px-3 py-6 text-center text-[11px] text-muted">
              {errorMessage}
            </p>
          )}
          {!firstLoad && !error && items.length === 0 && (
            <p className="px-3 py-6 text-center text-[11px] text-muted">
              {emptyMessage}
            </p>
          )}
          {preview.length > 0 && (
            <ul
              role="menu"
              aria-label={listLabel}
              className="max-h-[55vh] divide-y divide-gold-soft/50 overflow-y-auto"
            >
              {preview.map((item) => {
                // Look up the icon that belongs to the kind of notification.
                const Icon = notificationsText.kinds[item.kind].icon;
                // Render one row; unread rows are tinted and carry a gold dot.
                return (
                  <li key={item.id} role="none">
                    <Link
                      to={item.actionPath || viewAllPath}
                      role="menuitem"
                      onClick={() => handleOpen(item.id)}
                      className={cn(
                        "flex items-start gap-2.5 px-3 py-2.5 transition-colors hover:bg-alabaster focus-visible:bg-alabaster",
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

          {/* Link to the full notification centre. */}
          <Link
            to={viewAllPath}
            onClick={close}
            className="flex items-center justify-center gap-1.5 border-t border-gold-soft/70 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider text-gold-deep transition-colors hover:bg-alabaster"
          >
            {viewAllLabel}
            <ViewAllIcon aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
