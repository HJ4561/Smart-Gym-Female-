// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
// Import texts and helpers.
import { adminInboxText } from '../../data/admin/inbox';
import { formatInboxAge } from '../../utils/formatInboxTime';
import { getInitials } from '../../utils/getInitials';
import { cn } from '../../utils/cn';

// List of messages with its heading, the unread count and the button that marks every message as read.
export default function MessageList({ inbox }) {
  // Read the texts and icons of the list.
  const { title, unreadSuffix, markAllLabel, markAllIcon: MarkAllIcon, emptyMessage, unreadDotLabel, openLabel, fallbackTopic } = adminInboxText.list;
  const unread = inbox.summary.unread;

  // Render the heading and the messages; on a phone the list hides while a message is open.
  return (
    <PanelCard className={cn('flex min-h-0 flex-col gap-2 print:hidden lg:max-h-[42rem]', inbox.phoneView === 'detail' && 'hidden lg:flex')}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-extrabold">
          {title}
          {unread > 0 && (
            <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-bold text-gold-deep">
              {unread} {unreadSuffix}
            </span>
          )}
        </h2>
        <button type="button" disabled={inbox.busy} onClick={inbox.markAllRead} className="inline-flex items-center gap-1 text-[11px] font-bold text-gold-deep transition-colors hover:underline disabled:opacity-50">
          <MarkAllIcon aria-hidden="true" className="size-4" />
          {markAllLabel}
        </button>
      </div>
      {inbox.visible.length === 0 ? (
        <p className="rounded-xl bg-alabaster/70 p-6 text-center text-[11px] text-muted">{emptyMessage}</p>
      ) : (
        <ul className="flex min-h-0 flex-col gap-1 overflow-y-auto">
          {inbox.visible.map((message) => {
            const active = inbox.selected?.id === message.id;
            const isNew = message.status === 'new';
            return (
              <li key={message.id}>
                <button type="button" aria-current={active} aria-label={`${openLabel} ${message.name}`} onClick={() => inbox.open(message)} className={cn('relative flex w-full gap-2.5 rounded-2xl p-2.5 text-left transition-colors', active ? 'bg-gold-soft/80' : 'hover:bg-alabaster')}>
                  <span className="relative grid size-9 shrink-0 place-items-center rounded-full bg-alabaster text-[11px] font-bold text-gold-dark">
                    {getInitials(message.name)}
                    {isNew && <span title={unreadDotLabel} className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-gold ring-2 ring-white" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={cn('truncate text-xs', isNew ? 'font-extrabold' : 'font-bold')}>{message.name}</span>
                      <span className="shrink-0 text-[10px] text-muted">{formatInboxAge(message.createdAt)}</span>
                    </span>
                    <span className={cn('block truncate text-[11px]', isNew ? 'font-bold' : 'font-semibold')}>{message.topic || fallbackTopic}</span>
                    <span className="block truncate text-[11px] text-muted">{message.paragraphs[0]?.split('\n')[0] ?? ''}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </PanelCard>
  );
}
