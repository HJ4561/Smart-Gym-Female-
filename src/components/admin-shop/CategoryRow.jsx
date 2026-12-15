// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import ApprovalStatePill from './ApprovalStatePill';
import RowActionsMenu from '../admin-shared/RowActionsMenu';
// Import texts.
import { adminShopCategoriesText } from '../../data/admin/shopCategories';
// Import the shared table styles.
import { tableRowClass } from '../../constants/tableStyles';


// Three-dot menu with the edit action, the action that hides or shows the category, the action that withdraws a waiting request and the delete action; deleting is only possible for an empty category.
function CategoryActions({ category, busy, onEdit, onToggle, onWithdraw, onDelete }) {
  // Read the labels and icons of the actions.
  const { editLabel, editIcon, hideLabel, showLabel, hideIcon, showIcon, withdrawLabel, withdrawIcon, deleteLabel, deleteIcon, deleteBlockedTitle } = adminShopCategoriesText.list;
  const deleteBlocked = category.productCount > 0;
  const items = [
    { key: 'edit', ariaLabel: `${editLabel} ${category.name}`, label: editLabel, icon: editIcon, onSelect: () => onEdit(category) },
    { key: 'toggle', ariaLabel: `${category.active ? hideLabel : showLabel}: ${category.name}`, label: category.active ? hideLabel : showLabel, icon: category.active ? hideIcon : showIcon, onSelect: () => onToggle(category) },
    // A staff member can take back a change that waits for an administrator.
    ...(onWithdraw && category.pendingIds.length > 0 ? [{ key: 'withdraw', ariaLabel: `${withdrawLabel}: ${category.name}`, label: withdrawLabel, icon: withdrawIcon, onSelect: () => onWithdraw(category) }] : []),
    { key: 'delete', ariaLabel: `${deleteLabel}: ${category.name}`, label: deleteLabel, icon: deleteIcon, danger: true, disabled: deleteBlocked, title: deleteBlocked ? deleteBlockedTitle : undefined, onSelect: () => onDelete(category) },
  ];
  return (
    <div className="flex justify-end">
      <RowActionsMenu name={category.name} items={items} busy={busy} />
    </div>
  );
}

// One category, rendered as a table row on tablets and desktops and as a card on phones; "confirmSlot" holds the open question.
export default function CategoryRow({ category, variant, busy, onEdit, onToggle, onWithdraw, onDelete, confirmSlot }) {
  // Read the texts of the row.
  const { list, statuses } = adminShopCategoriesText;
  const status = category.active ? statuses.visible : statuses.hidden;

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold leading-tight">{category.name}</p>
            <p className="font-mono text-[10px] text-muted">{category.key}</p>
          </div>
          <span className="flex flex-wrap items-center justify-end gap-1">
            <StatusPill tone={status.tone}>{status.label}</StatusPill>
            <ApprovalStatePill item={category} />
          </span>
        </div>
        <p className="text-muted">{category.description || list.noDescription}</p>
        <p className="text-muted">
          {list.productsLabel(category.productCount)} · #{category.displayOrder} · <span className="font-mono">{category.icon || list.noIcon}</span>
        </p>
        <div className="flex justify-end">
          <CategoryActions category={category} busy={busy} onEdit={onEdit} onToggle={onToggle} onWithdraw={onWithdraw} onDelete={onDelete} />
        </div>
        {confirmSlot}
      </li>
    );
  }

  // Render a table row for larger screens, followed by a row for the open question.
  return (
    <>
      <tr className={tableRowClass}>
        <td className="py-1.5 pl-3 pr-2">
          <p className="text-[10.5px] font-bold leading-tight">{category.name}</p>
          <p className="font-mono text-[10px] text-muted">{category.key}</p>
        </td>
        <td className="px-2 py-1.5 font-mono text-[10px] text-muted">{category.icon || list.noIcon}</td>
        <td className="px-2 py-1.5 text-muted">{category.description || list.noDescription}</td>
        <td className="px-2 py-1.5 font-bold">{category.productCount}</td>
        <td className="px-2 py-1.5">{category.displayOrder}</td>
        <td className="px-2 py-1.5">
          <span className="flex flex-wrap items-center justify-end gap-1">
            <StatusPill tone={status.tone}>{status.label}</StatusPill>
            <ApprovalStatePill item={category} />
          </span>
        </td>
        <td className="py-1.5 pl-2 pr-3">
          <CategoryActions category={category} busy={busy} onEdit={onEdit} onToggle={onToggle} onWithdraw={onWithdraw} onDelete={onDelete} />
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
