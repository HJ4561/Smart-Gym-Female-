// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
// Import texts and helpers.
import { adminApprovalsText } from '../../data/admin/approvals';
import { PREVIEW_FIELDS } from '../../utils/buildApprovalModel';
import { cn } from '../../utils/cn';

// Left edge colour of a card by the state of its request.
const edges = { pending: 'border-amber-400', approved: 'border-emerald-500', rejected: 'border-red-500', withdrawn: 'border-charcoal/25' };

// One request of the queue as a card: the kind chip and type, the moment, the title, the sender, the first changed fields and the note of the decision.
// The whole card is one button that opens the review drawer.
export default function ApprovalRow({ approval, onOpen }) {
  // Read the texts and the icons of the row.
  const { row, kinds, statusTones, tabs } = adminApprovalsText;
  const { personIcon: PersonIcon, noteIcon: NoteIcon } = row;
  const kind = kinds[approval.kind];
  const KindIcon = kind?.icon;
  const statusLabel = tabs.items.find((tab) => tab.id === approval.status)?.label ?? approval.status;
  const handled = approval.status !== 'pending';
  const shown = approval.changes.slice(0, PREVIEW_FIELDS);
  const hidden = approval.changes.length - shown.length;
  // Date of the decision for a handled request, otherwise the day it was sent.
  const moment = handled && approval.reviewedAt ? approval.reviewedAt : approval.createdAt;

  // Render the card.
  return (
    <li>
      <button
        type="button"
        aria-label={row.openLabel(approval.summary)}
        onClick={() => onOpen(approval)}
        className={cn('flex w-full flex-col gap-1.5 rounded-2xl border-l-4 bg-white p-3 text-left shadow-card transition-shadow duration-200 hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-gold', edges[approval.status] ?? edges.withdrawn)}
      >
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {kind && (
            <StatusPill tone={kind.tone} icon={KindIcon}>
              {approval.kindLabel}
            </StatusPill>
          )}
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-gold-dark">{approval.typeLabel}</span>
          {handled && <StatusPill tone={statusTones[approval.status] ?? 'muted'}>{statusLabel}</StatusPill>}
          <span className="ml-auto text-[10.5px] text-muted">{moment}</span>
        </span>
        <span className="break-words text-sm font-extrabold leading-snug">{approval.summary}</span>
        <span className="flex flex-wrap items-center gap-1 text-[11px] text-muted">
          <PersonIcon aria-hidden="true" className="size-3.5 text-gold-deep" />
          {row.from(approval.submitterName, approval.submitterRole)}
          {handled && ` · ${row.decided(statusLabel.toLowerCase(), approval.reviewerName)}`}
        </span>
        {shown.length > 0 && (
          <span className="flex flex-col gap-0.5 rounded-xl bg-alabaster/60 p-2 text-[11px]">
            {shown.map((change) => (
              <span key={change.field} className="break-words">
                <span className="font-bold">{change.label}:</span> <span className="text-muted">{change.before}</span> <span aria-hidden="true">→</span> <span className="font-semibold">{change.after}</span>
              </span>
            ))}
            {hidden > 0 && <span className="font-semibold text-gold-dark">{row.moreChanges(hidden)}</span>}
          </span>
        )}
        {approval.reviewNote && (
          <span className="flex items-start gap-1 text-[11px] text-muted">
            <NoteIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-gold-deep" />
            <span className="break-words">
              {row.noteLabel}: {approval.reviewNote}
            </span>
          </span>
        )}
      </button>
    </li>
  );
}
