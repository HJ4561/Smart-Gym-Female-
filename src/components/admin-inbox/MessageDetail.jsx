// Import shared pieces.
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
import ConfirmStep from '../admin-shared/ConfirmStep';
// Import texts and helpers.
import { adminInboxText } from '../../data/admin/inbox';
import { formatInboxMoment } from '../../utils/formatInboxTime';
import { getInitials } from '../../utils/getInitials';
import { cn } from '../../utils/cn';

// Keep only the digits of a phone number, the form that a WhatsApp link needs.
const digitsOf = (phone) => phone.replace(/\D/g, '');

// The open message: sender, contact details, the topic, the message and the buttons to reply, archive, print and delete.
export default function MessageDetail({ inbox }) {
  // Read the texts and icons of the detail.
  const { detail, list } = adminInboxText;
  const message = inbox.selected;
  const { backIcon: BackIcon, emptyTitle, emptyText } = detail;
  const hiddenOnPhone = inbox.phoneView === 'list';

  // Nothing is open yet.
  if (!message) {
    return (
      <PanelCard className={cn('flex min-h-64 flex-col items-center justify-center gap-1 text-center', hiddenOnPhone && 'hidden lg:flex')}>
        <h2 className="text-sm font-extrabold">{emptyTitle}</h2>
        <p className="text-[11px] text-muted">{emptyText}</p>
      </PanelCard>
    );
  }

  // Read the icons and values that depend on the message.
  const { emailIcon: EmailIcon, phoneIcon: PhoneIcon, receivedIcon: ReceivedIcon, printIcon: PrintIcon, deleteIcon: DeleteIcon, replyEmailIcon: ReplyIcon, replyWhatsappIcon: WhatsappIcon } = detail;
  const { markNewIcon: MarkNewIcon } = detail;
  const ArchiveIcon = message.status === 'archived' ? detail.unarchiveIcon : detail.archiveIcon;
  const heading = message.topic || list.fallbackTopic;
  const digits = digitsOf(message.phone);
  const roundButton = 'grid size-9 place-items-center rounded-full bg-alabaster text-base transition-colors hover:bg-gold-soft';

  // Render the detail; on a phone it replaces the list.
  return (
    <PanelCard className={cn('flex min-w-0 flex-col gap-3', hiddenOnPhone && 'hidden lg:flex')}>
      <button type="button" onClick={inbox.backToList} className="inline-flex w-fit items-center gap-1 text-[11px] font-bold text-gold-deep lg:hidden print:hidden">
        <BackIcon aria-hidden="true" className="size-4" />
        {detail.backLabel}
      </button>

      {/* Sender and the small tool buttons. */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-gold text-sm font-extrabold text-charcoal">
            {getInitials(message.name)}
          </span>
          <div className="min-w-0">
            <h2 className="flex flex-wrap items-center gap-2 break-words text-base font-extrabold leading-tight">
              {message.name}
              <StatusPill tone={message.status === 'new' ? 'warning' : 'muted'}>{detail.statusLabels[message.status]}</StatusPill>
            </h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted">
              {message.email && (
                <span className="inline-flex items-center gap-1 break-all">
                  <EmailIcon aria-hidden="true" className="size-3.5 text-gold-dark" />
                  {message.email}
                </span>
              )}
              {message.phone && (
                <span className="inline-flex items-center gap-1 break-all">
                  <PhoneIcon aria-hidden="true" className="size-3.5 text-gold-dark" />
                  {message.phone}
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 print:hidden">
          <button type="button" onClick={() => window.print()} aria-label={detail.printLabel} title={detail.printLabel} className={roundButton}>
            <PrintIcon aria-hidden="true" />
          </button>
          {inbox.canDelete && (
            <button type="button" disabled={inbox.busy} onClick={() => inbox.setConfirmId(message.id)} aria-label={detail.deleteLabel} title={detail.deleteLabel} className={cn(roundButton, 'hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50')}>
              <DeleteIcon aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {inbox.canDelete && inbox.confirmId === message.id && (
        <div className="print:hidden">
          <ConfirmStep question={detail.confirmQuestion} confirmLabel={detail.confirmYes} cancelLabel={detail.confirmNo} busy={inbox.busy} onConfirm={() => inbox.remove(message)} onCancel={() => inbox.setConfirmId(null)} />
        </div>
      )}

      {formatInboxMoment(message.createdAt) && (
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-muted">
          <ReceivedIcon aria-hidden="true" className="size-3.5 text-gold-dark" />
          {detail.receivedPrefix} {formatInboxMoment(message.createdAt)}
        </p>
      )}

      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 border-t border-gold-soft/70 pt-3">
        <h3 className="break-words text-lg font-extrabold leading-tight">{heading}</h3>
        {message.subtopic && <span className="rounded-full bg-alabaster px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider">{message.subtopic}</span>}
      </div>

      <div className="flex flex-col gap-2.5 rounded-2xl bg-alabaster p-4 text-xs leading-relaxed sm:text-[13px]">
        {message.paragraphs.map((paragraph, index) => (
          // The paragraphs have no id of their own; they never change while the message is open.
          <p key={`${index}-${paragraph.slice(0, 20)}`} className="whitespace-pre-line break-words">
            {paragraph}
          </p>
        ))}
      </div>

      {/* Reply and housekeeping buttons. */}
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        {message.email && (
          <Button href={`mailto:${message.email}?subject=${encodeURIComponent(`${detail.replyPrefix} ${heading}`)}`} size="sm" icon={<ReplyIcon aria-hidden="true" className="size-4" />}>
            {detail.replyEmailLabel}
          </Button>
        )}
        {digits.length >= detail.whatsappMinDigits && (
          <Button href={`https://wa.me/${digits}`} variant="light" size="sm" icon={<WhatsappIcon aria-hidden="true" className="size-4" />}>
            {detail.replyWhatsappLabel}
          </Button>
        )}
        {message.status === 'read' && (
          <Button type="button" variant="light" size="sm" disabled={inbox.busy} onClick={() => inbox.markNew(message)} icon={<MarkNewIcon aria-hidden="true" className="size-4" />}>
            {detail.markNewLabel}
          </Button>
        )}
        <Button type="button" variant="light" size="sm" disabled={inbox.busy} onClick={() => inbox.toggleArchive(message)} icon={<ArchiveIcon aria-hidden="true" className="size-4" />}>
          {message.status === 'archived' ? detail.unarchiveLabel : detail.archiveLabel}
        </Button>
      </div>
    </PanelCard>
  );
}
