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
import { adminLayoutText } from "../../data/admin/layout";
import { notificationsText } from "../../data/member/notifications";
import { t as tr } from '../../i18n/translate';

// Notification centre of the admin area: reads the shared notifications and assembles the sections only.
export default function AdminNotificationsPage() {
  // Read the shared notifications, their numbers and their actions.
  const {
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
  // Own the filter, the search text and the page.
  const feed = useNotificationFeed(items);
  // Read the texts of the header and the icon of its button.
  const { title, highlight, description, markAllLabel } =
    adminLayoutText.notificationsPage;
  const MarkIcon = notificationsText.header.markAllIcon;

  // Load the list again once when the page opens, so it is up to date even when the admin area was opened a while ago.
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
          titleId="admin-notifications-title"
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
            />
            <NotificationFeed
              feed={feed}
              actionError={actionError}
              markAllDisabled={unreadCount === 0}
              onOpen={markRead}
              onRead={markRead}
              onDelete={remove}
              onMarkAllRead={markAllRead}
            />
          </div>
        </AsyncState>
      </div>
    </>
  );
}
