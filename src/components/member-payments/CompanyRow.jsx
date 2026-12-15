// Import shared pieces.
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import StatusPill from '../member-shared/StatusPill';
// Import texts and helpers.
import { paymentsText } from '../../data/member/payments';

// One saved company: its name, VAT number and city, with the edit and the remove actions.
// Removing a company needs a second confirming press, so a company is never lost by one slip.
export default function CompanyRow({ company, confirming, busy, onEdit, onAskRemove, onConfirmRemove, onKeep }) {
  // Read the texts of the row.
  const { editLabel, removeLabel, confirmRemoveLabel, keepLabel, inactiveLabel, vatPrefix, editAriaLabel, removeAriaLabel } = paymentsText.companies;
  const place = company.city;

  // Render the details on the left and the actions on the right.
  return (
    <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="text-xs font-extrabold leading-snug">{company.name}</p>
          {!company.active && <StatusPill tone="muted">{inactiveLabel}</StatusPill>}
        </div>
        <p className="text-[11px] text-muted">
          {vatPrefix} {company.vatNumber}
          {place && <span aria-hidden="true"> · </span>}
          {place}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
        {!confirming && (
          <>
            <Button type="button" size="xs" variant="light" disabled={busy} aria-label={editAriaLabel(company.name)} onClick={() => onEdit(company)}>
              {editLabel}
            </Button>
            <Button type="button" size="xs" variant="soft" disabled={busy} aria-label={removeAriaLabel(company.name)} onClick={() => onAskRemove(company.id)}>
              {removeLabel}
            </Button>
          </>
        )}
        {confirming && (
          <>
            <Button type="button" size="xs" variant="dark" disabled={busy} onClick={() => onConfirmRemove(company.id)} icon={busy ? <Spinner className="size-3" /> : undefined}>
              {confirmRemoveLabel}
            </Button>
            <button type="button" onClick={onKeep} disabled={busy} className="text-[11px] font-bold text-gold-deep hover:underline disabled:opacity-50">
              {keepLabel}
            </button>
          </>
        )}
      </div>
    </li>
  );
}
