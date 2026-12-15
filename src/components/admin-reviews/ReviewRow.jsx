// Import shared pieces.
import Rating from '../ui/Rating';
import Button from '../ui/Button';
import StatusPill from '../member-shared/StatusPill';
import ConfirmStep from '../admin-shared/ConfirmStep';
// Import texts and helpers.
import { adminReviewsText } from '../../data/admin/reviews';
import { cn } from '../../utils/cn';

// Left edge colour of a card by the state of its review.
const edges = { approved: 'border-emerald-500', pending: 'border-amber-400', rejected: 'border-red-500' };

// One review as a card: what it is about, the stars, the comment, the member, the state and the delete button with its question.
export default function ReviewRow({ review, asking, busy, error, onDelete, onConfirm, onCancel }) {
  // Read the texts and the icons of the row.
  const { row, statuses, deleteStep } = adminReviewsText;
  const { personIcon: PersonIcon, deleteIcon: DeleteIcon } = row;
  const status = statuses[review.status];
  const memberName = review.memberName || row.unknownMember;

  // Render the card.
  return (
    <li className={cn('flex flex-col gap-1.5 rounded-2xl border-l-4 bg-white p-3 shadow-card', edges[review.status] ?? 'border-charcoal/25')}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="min-w-0 break-words text-sm font-extrabold leading-snug">{review.about}</span>
        {status && <StatusPill tone={status.tone}>{status.label}</StatusPill>}
        <span className="ml-auto text-[10.5px] text-muted">{review.createdAt}</span>
      </div>
      <div className="flex items-center gap-2">
        <Rating value={review.rating} />
        <span className="text-[11px] font-bold">{row.ratingText(review.rating)}</span>
      </div>
      <p className={cn('break-words text-[11.5px]', !review.comment && 'italic text-muted')}>{review.comment || row.noComment}</p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1 text-[11px] text-muted">
          <PersonIcon aria-hidden="true" className="size-3.5 text-gold-deep" />
          <span className="font-semibold text-charcoal">{memberName}</span>
          {review.memberEmail && <span className="break-all">· {review.memberEmail}</span>}
        </span>
        <Button type="button" variant="light" size="xs" disabled={busy || asking} aria-label={row.deleteAria(review.about, memberName)} onClick={() => onDelete(review)} icon={<DeleteIcon aria-hidden="true" className="size-4" />} className="text-red-700 shadow-card hover:bg-red-50">
          {row.deleteLabel}
        </Button>
      </div>
      {asking && <ConfirmStep question={deleteStep.question(review)} confirmLabel={deleteStep.confirm} busy={busy} error={error} onConfirm={() => onConfirm(review)} onCancel={onCancel} />}
    </li>
  );
}
