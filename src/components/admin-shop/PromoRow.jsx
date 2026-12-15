// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import ApprovalStatePill from './ApprovalStatePill';
import RowActionsMenu from '../admin-shared/RowActionsMenu';
// Import texts and helpers.
import { adminShopPromosText } from '../../data/admin/shopPromos';
import { formatCalendarDate, getPromoState } from '../../utils/buildShopPromoModel';
// Import the shared table styles.
import { tableRowClass } from '../../constants/tableStyles';


// Write the validity of a promo code as calendar dates, or as "No expiry" when it has no dates.
function describeValidity(promo) {
  const { validity, noExpiry } = adminShopPromosText.list;
  const from = promo.validFrom ? formatCalendarDate(promo.validFrom) : '';
  const until = promo.validUntil ? formatCalendarDate(promo.validUntil) : '';
  if (from && until) return validity.range(from, until);
  if (from) return validity.from(from);
  if (until) return validity.until(until);
  return noExpiry;
}

// Three-dot menu with the edit action, the action that switches the code on or off, the action that withdraws a waiting request and the delete action.
function PromoActions({ promo, busy, onEdit, onSwitch, onWithdraw, onDelete }) {
  // Read the labels and icons of the actions.
  const { editLabel, editIcon, switchOffLabel, switchOnLabel, switchOffIcon, switchOnIcon, withdrawLabel, withdrawIcon, deleteLabel, deleteIcon } = adminShopPromosText.list;
  const items = [
    { key: 'edit', ariaLabel: `${editLabel} ${promo.code}`, label: editLabel, icon: editIcon, onSelect: () => onEdit(promo) },
    { key: 'switch', ariaLabel: `${promo.active ? switchOffLabel : switchOnLabel}: ${promo.code}`, label: promo.active ? switchOffLabel : switchOnLabel, icon: promo.active ? switchOffIcon : switchOnIcon, onSelect: () => onSwitch(promo) },
    // A staff member can take back a change that waits for an administrator.
    ...(onWithdraw && promo.pendingIds.length > 0 ? [{ key: 'withdraw', ariaLabel: `${withdrawLabel}: ${promo.code}`, label: withdrawLabel, icon: withdrawIcon, onSelect: () => onWithdraw(promo) }] : []),
    { key: 'delete', ariaLabel: `${deleteLabel}: ${promo.code}`, label: deleteLabel, icon: deleteIcon, danger: true, onSelect: () => onDelete(promo) },
  ];
  return (
    <div className="flex justify-end">
      <RowActionsMenu name={promo.code} items={items} busy={busy} />
    </div>
  );
}

// One promo code, rendered as a table row on tablets and desktops and as a card on phones; "confirmSlot" holds the open delete question.
export default function PromoRow({ promo, variant, busy, onEdit, onSwitch, onWithdraw, onDelete, confirmSlot }) {
  // Read the texts of the row.
  const { list, states } = adminShopPromosText;
  const state = states[getPromoState(promo)];

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[10.5px] font-bold">{promo.code}</p>
            <p className="text-muted">{promo.description || list.noDescription}</p>
          </div>
          <span className="flex flex-wrap items-center justify-end gap-1">
            <StatusPill tone={state.tone}>{state.label}</StatusPill>
            <ApprovalStatePill item={promo} />
          </span>
        </div>
        <p className="text-muted">
          {list.discount(promo.percent)} · {list.uses(promo.usedCount, promo.maxUses)} · {describeValidity(promo)}
        </p>
        <div className="flex justify-end">
          <PromoActions promo={promo} busy={busy} onEdit={onEdit} onSwitch={onSwitch} onWithdraw={onWithdraw} onDelete={onDelete} />
        </div>
        {confirmSlot}
      </li>
    );
  }

  // Render a table row for larger screens, followed by a row for the open delete question.
  return (
    <>
      <tr className={tableRowClass}>
        <td className="py-1.5 pl-3 pr-2">
          <p className="font-mono text-[10.5px] font-bold">{promo.code}</p>
          <p className="text-[10px] text-muted">{promo.description || list.noDescription}</p>
        </td>
        <td className="px-2 py-1.5 font-bold">{list.discount(promo.percent)}</td>
        <td className="px-2 py-1.5">{list.uses(promo.usedCount, promo.maxUses)}</td>
        <td className="px-2 py-1.5 text-muted">{describeValidity(promo)}</td>
        <td className="px-2 py-1.5">
          <span className="flex flex-wrap items-center justify-end gap-1">
            <StatusPill tone={state.tone}>{state.label}</StatusPill>
            <ApprovalStatePill item={promo} />
          </span>
        </td>
        <td className="py-1.5 pl-2 pr-3">
          <PromoActions promo={promo} busy={busy} onEdit={onEdit} onSwitch={onSwitch} onWithdraw={onWithdraw} onDelete={onDelete} />
        </td>
      </tr>
      {confirmSlot && (
        <tr>
          <td colSpan={list.columns.length} className="px-3 pb-2">
            {confirmSlot}
          </td>
        </tr>
      )}
    </>
  );
}
