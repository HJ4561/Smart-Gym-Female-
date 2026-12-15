// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import SmartImage from '../ui/SmartImage';
import RowActionsMenu from '../admin-shared/RowActionsMenu';
// Import texts and helpers.
import { adminWebsiteListsText } from '../../data/admin/websiteLists';
import { cn } from '../../utils/cn';

// Shared look of the small round buttons.
const roundButton = 'grid size-6 place-items-center rounded-full bg-alabaster text-sm transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-alabaster';

// Arrows that move an item up or down, with its position next to them; they are off while a filter is active.
function OrderControl({ position, total, disabled, item, title, onMove }) {
  const { moveUpLabel, moveDownLabel, moveUpIcon: UpIcon, moveDownIcon: DownIcon, orderHint } = adminWebsiteListsText.table;
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex flex-col gap-1">
        <button type="button" disabled={disabled || position === 1} onClick={() => onMove(item, -1)} aria-label={`${moveUpLabel}: ${title}`} title={disabled ? orderHint : undefined} className={roundButton}>
          <UpIcon aria-hidden="true" />
        </button>
        <button type="button" disabled={disabled || position === total} onClick={() => onMove(item, 1)} aria-label={`${moveDownLabel}: ${title}`} title={disabled ? orderHint : undefined} className={roundButton}>
          <DownIcon aria-hidden="true" />
        </button>
      </div>
      <span className="rounded-full bg-gold-soft px-2 py-1 text-[10.5px] font-bold">#{position}</span>
    </div>
  );
}

// Title and abstract of an item.
function ItemText({ item, title }) {
  return (
    <div className="min-w-0">
      <h3 className="break-words text-[10.5px] font-bold leading-snug sm:text-sm">{title}</h3>
      {item.summary && <p className="line-clamp-1 text-[10.5px] text-muted">{item.summary}</p>}
    </div>
  );
}

// Pill that shows whether an item is on the website and hides or shows it when pressed.
function VisibilityToggle({ item, title, busy, onToggle }) {
  const { visibleLabel, hiddenLabel, visibleIcon: VisibleIcon, hiddenIcon: HiddenIcon, toggleVisibleLabel, toggleHiddenLabel } = adminWebsiteListsText.table;
  const Icon = item.active ? VisibleIcon : HiddenIcon;
  return (
    <button type="button" disabled={busy} onClick={() => onToggle(item)} aria-pressed={item.active} aria-label={`${item.active ? toggleVisibleLabel : toggleHiddenLabel}: ${title}`} className="disabled:cursor-not-allowed disabled:opacity-50">
      <StatusPill tone={item.active ? 'success' : 'muted'} icon={Icon}>
        {item.active ? visibleLabel : hiddenLabel}
      </StatusPill>
    </button>
  );
}

// Edit and delete buttons; the delete button asks for a confirmation first.
function ItemActions({ item, title, busy, confirming, onEdit, onAskDelete, onCancelDelete, onDelete }) {
  const { editLabel, editIcon: EditIcon, deleteLabel, deleteIcon: DeleteIcon, confirmQuestion, confirmYes, confirmNo } = adminWebsiteListsText.table;
  if (confirming) {
    return (
      <div role="alertdialog" aria-label={confirmQuestion} className="flex flex-wrap items-center justify-end gap-1.5">
        <span className="text-[10.5px] font-bold">{confirmQuestion}</span>
        <button type="button" disabled={busy} onClick={() => onDelete(item)} className="rounded-full bg-red-600 px-2.5 py-1 text-[10.5px] font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-50">
          {confirmYes}
        </button>
        <button type="button" onClick={onCancelDelete} className="rounded-full bg-alabaster px-2.5 py-1 text-[10.5px] font-semibold transition-colors hover:bg-gold-soft">
          {confirmNo}
        </button>
      </div>
    );
  }
  // Entries of the menu; the delete entry opens the confirmation question.
  const items = [
    { key: 'edit', ariaLabel: `${editLabel}: ${title}`, label: editLabel, icon: EditIcon, onSelect: () => onEdit(item) },
    { key: 'delete', ariaLabel: `${deleteLabel}: ${title}`, label: deleteLabel, icon: DeleteIcon, danger: true, onSelect: () => onAskDelete(item.id) },
  ];
  return (
    <div className="flex justify-end">
      <RowActionsMenu name={title} items={items} busy={busy} />
    </div>
  );
}

// One item of a list, rendered as a table row on tablets and desktops and as a card on phones.
export default function WebsiteItemRow({ entry, total, variant, lists }) {
  // Read the item, its position and the values that the controls share.
  const { item, position } = entry;
  const title = item.title || adminWebsiteListsText.table.untitled;
  const hasImage = lists.schema.hasImage;
  const actionProps = { item, title, busy: lists.busy, confirming: lists.deleteId === item.id, onEdit: lists.openEdit, onAskDelete: lists.askDelete, onCancelDelete: lists.cancelDelete, onDelete: lists.confirmDelete };
  const orderProps = { position, total, disabled: lists.busy || lists.filtersActive, item, title, onMove: lists.move };

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className={cn('flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5', !item.active && 'opacity-80')}>
        <div className="flex items-start gap-2.5">
          {hasImage && (
            <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg">
              <SmartImage src={item.imageUrl} alt="" />
            </div>
          )}
          <ItemText item={item} title={title} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <OrderControl {...orderProps} />
          <VisibilityToggle item={item} title={title} busy={lists.busy} onToggle={lists.toggleVisible} />
        </div>
        <ItemActions {...actionProps} />
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <tr className={cn('border-t border-gold-soft/70 align-middle', !item.active && 'opacity-80')}>
      <td className="py-1.5 pl-3 pr-2">
        <OrderControl {...orderProps} />
      </td>
      {hasImage && (
        <td className="px-2 py-1.5">
          <div className="h-12 w-20 overflow-hidden rounded-lg">
            <SmartImage src={item.imageUrl} alt="" />
          </div>
        </td>
      )}
      <td className="max-w-md px-2 py-1.5">
        <ItemText item={item} title={title} />
      </td>
      <td className="px-2 py-1.5">
        <VisibilityToggle item={item} title={title} busy={lists.busy} onToggle={lists.toggleVisible} />
      </td>
      <td className="py-1.5 pl-2 pr-3">
        <ItemActions {...actionProps} />
      </td>
    </tr>
  );
}
