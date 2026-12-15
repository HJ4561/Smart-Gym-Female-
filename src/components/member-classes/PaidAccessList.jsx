// Import shared pieces.
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import StatusPill from '../member-shared/StatusPill';
// Import the texts and the date formatter.
import { classesText } from '../../data/member/classes';
import { formatPaymentDate } from '../../utils/buildPaymentsModel';

// What the member already paid for in a paid class: the whole class, or a row per paid session with a cancel action.
// Cancelling a session needs a second press. A whole class has no cancel button, because the front desk handles its refund.
export default function PaidAccessList({ access, running, disabled, confirmingDate, onAskCancel, onKeep, onCancel }) {
  // Read the texts of the list.
  const { wholeClassPaid, wholeClassRefundNote, paidSessionsTitle, cancelSessionLabel, cancelSessionConfirm } = classesText.paid;
  const spinner = running ? <Spinner className="size-3" /> : undefined;

  // Nothing to show without any access.
  if (access.kind === 'full') {
    return (
      <div className="flex flex-col gap-1 rounded-xl bg-emerald-50 p-2.5">
        <StatusPill tone="success" className="w-fit">
          {wholeClassPaid}
        </StatusPill>
        <p className="text-[10px] text-muted">{wholeClassRefundNote}</p>
      </div>
    );
  }
  if (access.kind !== 'session' || access.dates.length === 0) return null;

  // Render one row per paid date.
  return (
    <div className="flex flex-col gap-1.5 rounded-xl bg-emerald-50 p-2.5">
      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">{paidSessionsTitle}</p>
      <ul className="flex flex-col gap-1.5">
        {access.dates.map((date) => (
          <li key={date} className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
            <span>{formatPaymentDate(date) || date}</span>
            {confirmingDate === date ? (
              <span className="flex items-center gap-2">
                <Button type="button" size="xs" variant="dark" onClick={() => onCancel(date)} disabled={disabled} icon={spinner}>
                  {cancelSessionConfirm}
                </Button>
                <button type="button" onClick={onKeep} disabled={disabled} className="text-[11px] font-bold text-gold-deep hover:underline disabled:opacity-50">
                  {classesText.card.keepLabel}
                </button>
              </span>
            ) : (
              <Button type="button" size="xs" variant="light" onClick={() => onAskCancel(date)} disabled={disabled} aria-label={`${cancelSessionLabel} ${formatPaymentDate(date) || date}`}>
                {cancelSessionLabel}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
