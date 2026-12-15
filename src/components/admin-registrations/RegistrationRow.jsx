// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import MemberAvatar from '../member-shared/MemberAvatar';
import RegistrationDetails from './RegistrationDetails';
import RejectForm from './RejectForm';
import RowActionsMenu from '../admin-shared/RowActionsMenu';
// Import texts and helpers.
import { adminRegistrationsText } from '../../data/admin/registrations';
import { humanizeStatus } from '../../utils/buildMemberModel';
import { formatMoney } from '../../utils/formatMoney';
// Import the shared table styles.
import { tableRowClass } from '../../constants/tableStyles';


// Plan of the signup as a pill with the amount below it when the backend sent one.
function PlanBadge({ registration }) {
  const { table } = adminRegistrationsText;
  return (
    <div className="flex flex-col items-start gap-0.5">
      {registration.planName ? (
        <StatusPill tone="neutral" className="normal-case tracking-normal">
          {registration.planName}
        </StatusPill>
      ) : (
        <span className="text-[10.5px] italic text-muted">{table.noPlan}</span>
      )}
      {registration.amount !== null && (
        <span className="text-[10.5px] font-bold">
          {table.currency} {formatMoney(registration.amount)}
        </span>
      )}
    </div>
  );
}

// Payment pill: paid for confirmed and approved signups, unpaid for pending ones and the decision for rejected ones.
function PaymentPill({ registration }) {
  const { payments, statuses } = adminRegistrationsText;
  if (registration.status === 'rejected') return <StatusPill tone={statuses.rejected.tone}>{statuses.rejected.label}</StatusPill>;
  if (registration.status === 'payment_confirmed' || registration.status === 'approved') return <StatusPill tone={payments.paid.tone}>{payments.paid.label}</StatusPill>;
  if (registration.status === 'pending') return <StatusPill tone={payments.unpaid.tone}>{payments.unpaid.label}</StatusPill>;
  return <StatusPill tone="neutral">{humanizeStatus(registration.status)}</StatusPill>;
}

// Payment column: the payment pill with the receipt link of the signup below it when the backend sent one.
function PaymentCell({ registration }) {
  const { receiptLabel, receiptIcon: ReceiptIcon } = adminRegistrationsText.table;
  return (
    <div className="flex flex-col items-start gap-0.5">
      <PaymentPill registration={registration} />
      {registration.receiptUrl && (
        <a
          href={registration.receiptUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${receiptLabel}: ${registration.fullName}`}
          className="inline-flex items-center gap-1 text-[10px] font-bold text-gold-deep hover:underline"
        >
          <ReceiptIcon aria-hidden="true" className="size-3.5" />
          {receiptLabel}
        </a>
      )}
    </div>
  );
}

// Three-dot menu of a row: details always, approve for confirmed payments and reject for open signups; unpaid signups also show a quiet hint.
function RegistrationActions({ registration, queue }) {
  const { table } = adminRegistrationsText;
  const { approveLabel, approveIcon, rejectLabel, rejectIcon, detailsLabel, detailsIcon, waitingLabel } = table;
  const paid = registration.status === 'payment_confirmed';
  const open = registration.status === 'pending' || paid;
  const items = [
    { key: 'details', ariaLabel: `${detailsLabel} ${registration.fullName}`, label: detailsLabel, icon: detailsIcon, onSelect: () => queue.togglePanel(registration.id, 'details') },
    paid && { key: 'approve', ariaLabel: `${approveLabel} ${registration.fullName}`, label: approveLabel, icon: approveIcon, disabled: queue.busy, onSelect: () => queue.approve(registration) },
    open && { key: 'reject', ariaLabel: `${rejectLabel} ${registration.fullName}`, label: rejectLabel, icon: rejectIcon, danger: true, disabled: queue.busy, onSelect: () => queue.togglePanel(registration.id, 'reject') },
  ];

  return (
    <div className="inline-flex items-center justify-end gap-1.5">
      {registration.status === 'pending' && <span className="text-[10px] font-semibold text-muted">{waitingLabel}</span>}
      <RowActionsMenu name={registration.fullName} items={items} />
    </div>
  );
}

// Dialog of the open row: the rejection form or the payment details; nothing is rendered for the other rows.
function RowDialog({ registration, queue }) {
  if (queue.panel?.id !== registration.id) return null;
  if (queue.panel.kind === 'reject') return <RejectForm registration={registration} busy={queue.busy} error={queue.rejectError} onSubmit={(values) => queue.reject(registration, values)} onCancel={queue.closePanel} />;
  return <RegistrationDetails registration={registration} onClose={queue.closePanel} />;
}

// One signup, rendered as a table row on tablets and desktops and as a card on phones.
// The dialogs are rendered once, from the table row, so that the two layouts never open one twice; a dialog sits above the whole page, so it also opens on phones.
export default function RegistrationRow({ registration, variant, queue }) {
  // Read the texts of the row.
  const { table } = adminRegistrationsText;
  const phone = registration.phone || table.missing;

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-start gap-2.5">
          <MemberAvatar name={registration.fullName} photoUrl={registration.photoUrl} />
          <div className="min-w-0 flex-1">
            <p className="break-words text-[10.5px] font-bold leading-tight">{registration.fullName}</p>
            <p className="break-all text-muted">{registration.email}</p>
            <p className="text-muted">{phone}</p>
          </div>
          <PaymentCell registration={registration} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PlanBadge registration={registration} />
          <p className="font-mono text-[10px] text-muted">{registration.iqama || table.missing}</p>
        </div>
        <RegistrationActions registration={registration} queue={queue} />
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <tr className={tableRowClass}>
      <td className="py-1.5 pl-3 pr-2">
        <div className="flex items-center gap-2.5">
          <MemberAvatar name={registration.fullName} photoUrl={registration.photoUrl} />
          <p className="min-w-0 text-[10.5px] font-bold leading-tight">{registration.fullName}</p>
        </div>
      </td>
      <td className="px-2 py-1.5 font-mono text-[10px] text-muted">{registration.iqama || table.missing}</td>
      <td className="px-2 py-1.5">
        <p className="break-all">{registration.email}</p>
        <p className="text-muted">{phone}</p>
      </td>
      <td className="px-2 py-1.5">
        <PlanBadge registration={registration} />
      </td>
      <td className="px-2 py-1.5">
        <PaymentCell registration={registration} />
      </td>
      <td className="py-1.5 pl-2 pr-3 text-right">
        <RegistrationActions registration={registration} queue={queue} />
        <RowDialog registration={registration} queue={queue} />
      </td>
    </tr>
  );
}
