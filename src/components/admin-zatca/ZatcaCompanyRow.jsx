// Import shared pieces.
import Button from '../ui/Button';
import InitialsBadge from '../admin-shared/InitialsBadge';
import ConfirmStep from '../admin-shared/ConfirmStep';
import StatusPill from '../member-shared/StatusPill';
// Import texts.
import { adminZatcaText } from '../../data/admin/zatca';

// One company of the list: its name, its tax numbers, its city, the member it belongs to and, for an administrator, the buttons to edit and to remove it.
// Removing is a two-step action: the first press asks, the second one removes.
export default function ZatcaCompanyRow({ company, canEdit, confirming, busy, error, onEdit, onRequestRemove, onCancelRemove, onConfirmRemove }) {
  // Read the texts of the row.
  const { vatLine, vatOnlyLine, owner, address, inactive, editLabel, removeLabel, editAriaLabel, removeAriaLabel, removeQuestion, removeConfirm, removeKeep } = adminZatcaText.companies;

  // Render the line and, below it, the confirmation of a removal.
  return (
    <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[11px]">
      <div className="flex flex-wrap items-center gap-2.5">
        <InitialsBadge name={company.name} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
            <span className="break-words">{company.name}</span>
            {!company.active && <StatusPill tone="muted">{inactive}</StatusPill>}
          </p>
          <p className="text-muted">{company.crn ? vatLine(company.vatNumber, company.crn) : vatOnlyLine(company.vatNumber)}</p>
          <p className="text-muted">
            {[address(company), company.ownerName ? owner(company.ownerName) : ''].filter(Boolean).join(' · ')}
          </p>
        </div>
        {canEdit && (
          <div className="flex items-center gap-1.5">
            <Button type="button" variant="light" size="xs" aria-label={editAriaLabel(company.name)} onClick={() => onEdit(company)}>
              {editLabel}
            </Button>
            <Button type="button" variant="soft" size="xs" aria-label={removeAriaLabel(company.name)} disabled={busy} onClick={() => onRequestRemove(company)}>
              {removeLabel}
            </Button>
          </div>
        )}
      </div>
      {canEdit && confirming && <ConfirmStep question={removeQuestion} confirmLabel={removeConfirm} cancelLabel={removeKeep} busy={busy} error={error} onConfirm={() => onConfirmRemove(company)} onCancel={onCancelRemove} />}
    </li>
  );
}
