// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
import NotificationItem from './NotificationItem';
import NotificationPagination from './NotificationPagination';
// Import texts.
import { notificationsText } from '../../data/member/notifications';

// White panel that holds the list of notifications, its title, the error line and the pagination.
export default function NotificationFeed({ feed, actionError, markAllDisabled, onOpen, onRead, onDelete, onMarkAllRead }) {
  // Read the texts and the icon of the panel.
  const { title, totalSuffix, markAllLabel, markAllIcon: MarkIcon, emptyMessage } = notificationsText.feed;

  // Render the panel header, the list and the pagination.
  return (
    <Reveal from="up" distance={40} duration={0.7}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-extrabold sm:text-lg">{title}</h2>
            <StatusPill tone="neutral">
              {feed.totalFiltered} {totalSuffix}
            </StatusPill>
          </div>
          <button type="button" onClick={onMarkAllRead} disabled={markAllDisabled} className="inline-flex items-center gap-1 text-[11px] font-bold text-gold-deep hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:no-underline">
            <MarkIcon aria-hidden="true" className="size-3.5" />
            {markAllLabel}
          </button>
        </div>

        {/* One short line when reading or deleting a notification failed. */}
        {actionError && (
          <p role="alert" className="rounded-xl bg-red-50 p-2.5 text-[11px] font-semibold text-red-700">
            {actionError}
          </p>
        )}

        {/* The list is announced politely when filters or pages change. */}
        <div aria-live="polite">
          {feed.visible.length === 0 ? (
            <p className="p-5 text-center text-[11px] text-muted sm:text-xs">{emptyMessage}</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {feed.visible.map((item) => (
                <NotificationItem key={item.id} item={item} onOpen={onOpen} onRead={onRead} onDelete={onDelete} />
              ))}
            </ul>
          )}
        </div>

        <NotificationPagination page={feed.page} pageCount={feed.pageCount} pageSize={feed.pageSize} total={feed.totalFiltered} onPageChange={feed.setPage} />
      </PanelCard>
    </Reveal>
  );
}
