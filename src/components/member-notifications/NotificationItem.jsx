// Import shared pieces.
import Button from '../ui/Button';
import StatusPill from '../member-shared/StatusPill';
// Import data, helpers and the class merging function.
import { notificationsText } from '../../data/member/notifications';
import { formatRelativeTime } from '../../utils/formatRelativeTime';
import { cn } from '../../utils/cn';

// One notification of the feed: icon, badge, time, title, text, an optional action and the read and delete buttons.
export default function NotificationItem({ item, onOpen, onRead, onDelete }) {
  // Look up the icon and the button style that belong to the kind of notification.
  const kind = notificationsText.kinds[item.kind];
  const Icon = kind.icon;
  const ActionIcon = kind.actionIcon;
  const { markReadLabel, deleteLabel, deleteIcon: DeleteIcon, feed } = notificationsText;

  // Render the row; unread rows are tinted and carry a gold dot, high priority rows are tinted stronger.
  return (
    <li
      className={cn(
        'relative flex flex-col gap-2.5 rounded-2xl p-3 sm:flex-row sm:items-center sm:gap-3',
        item.isHigh ? 'bg-gold-soft/70' : item.unread ? 'bg-alabaster' : 'bg-transparent',
      )}
    >
      {/* Gold dot that marks an unread notification. */}
      {item.unread && <span role="img" aria-label={feed.unreadLabel} className="absolute right-3 top-3 size-2 rounded-full bg-gold sm:left-2.5 sm:right-auto sm:top-2.5" />}

      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span aria-hidden="true" className={cn('grid size-9 shrink-0 place-items-center rounded-xl text-lg text-gold-dark', item.unread ? 'bg-white' : 'bg-alabaster')}>
          <Icon />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-muted">
            <StatusPill tone={item.isHigh ? 'danger' : 'neutral'}>
              {item.badge}
              {item.isHigh && ` · ${feed.highPriorityLabel}`}
            </StatusPill>
            <span>{formatRelativeTime(item.minutesAgo)}</span>
          </div>
          <h3 className="mt-1 text-sm font-extrabold leading-snug">{item.title}</h3>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted sm:text-xs">{item.message}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        {/* Action button; opening it also marks the notification as read. */}
        {item.actionPath && (
          <Button to={item.actionPath} onClick={() => onOpen(item.id)} variant={kind.actionVariant} size="sm" icon={<ActionIcon aria-hidden="true" />} className="w-full sm:w-auto">
            {item.actionLabel || kind.badge}
          </Button>
        )}
        {item.unread && (
          <button type="button" onClick={() => onRead(item.id)} className="text-[11px] font-bold text-gold-deep hover:underline">
            {markReadLabel}
          </button>
        )}
        <button type="button" onClick={() => onDelete(item.id)} aria-label={deleteLabel} className="grid size-7 place-items-center rounded-full text-base text-muted transition-colors hover:bg-red-50 hover:text-red-600">
          <DeleteIcon aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
