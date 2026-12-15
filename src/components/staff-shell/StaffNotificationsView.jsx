// Import React helpers.
import { useEffect } from "react";
// Import shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import Button from "../../components/ui/Button";
import MemberPageHeader from "../../components/member-shared/MemberPageHeader";
// Import the notification sections shared with the member portal.
import NotificationStats from "../../components/member-notifications/NotificationStats";
import NotificationToolbar from "../../components/member-notifications/NotificationToolbar";
import NotificationFeed from "../../components/member-notifications/NotificationFeed";
// Import hooks and texts.
import { useMemberNotifications } from "../../hooks/useMemberNotifications";
import { useNotificationFeed } from "../../hooks/useNotificationFeed";
import { notificationsText } from "../../data/member/notifications";
import { t as tr } from '../../i18n/translate';

// Notification centre of a staff portal: reads the shared notifications and assembles the sections only.
// "text" holds the header texts of the portal and "titleId" names the heading for assistive technology.
export default function StaffNotificationsView({ text, titleId }) {
  // Read the shared notifications, their numbers and their actions.
  const {
    loader,
    items,
    unreadCount,
    loading,
    error,
    reload,
    refresh,
    markRead,
    markAllRead,
    remove,
    actionError,
  } = useMemberNotifications();
  // Own the filter, the search text, the day range and the page.
  const feed = useNotificationFeed(items, { loader });
  // Read the texts of the header and the icon of its button.
  const { title, highlight, description, markAllLabel } = text;
  const MarkIcon = notificationsText.header.markAllIcon;

  // Load the list again once when the page opens, so it is up to date even when the portal was opened a while ago.
  useEffect(() => {
    refresh();
  }, [refresh]);

  // Render the header, the summary, the toolbar and the feed.
  return (
    <>
      <Seo title={tr("Notifications")} noindex />
      <div className="flex flex-col gap-2.5 sm:gap-3">
        <MemberPageHeader
          title={title}
          highlight={highlight}
          description={description}
          titleId={titleId}
        >
          <Button
            type="button"
            variant="light"
            size="sm"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            icon={<MarkIcon aria-hidden="true" />}
          >
            {markAllLabel}
          </Button>
        </MemberPageHeader>
        <AsyncState
          loading={loading}
          error={error}
          onRetry={reload}
          loadingLabel={notificationsText.loadingLabel}
          errorMessage={notificationsText.errorMessage}
        >
          <NotificationStats counts={feed.counts} unreadCount={unreadCount} />
          <div className="flex flex-col gap-3">
            <NotificationToolbar
              filters={feed.filters}
              filter={feed.filter}
              onFilterChange={feed.changeFilter}
              query={feed.query}
              onQueryChange={feed.changeQuery}
              counts={feed.counts}
              range={feed.range}
            />
            <NotificationFeed
              feed={feed}
              actionError={actionError}
              markAllDisabled={unreadCount === 0}
              onOpen={feed.keepInSync(markRead)}
              onRead={feed.keepInSync(markRead)}
              onDelete={feed.keepInSyncOnDelete(remove)}
              onMarkAllRead={feed.keepInSync(markAllRead)}
            />
          </div>
        </AsyncState>
      </div>
    </>
  );
}
