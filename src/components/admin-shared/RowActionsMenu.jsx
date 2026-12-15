// Import the hook that handles opening and dismissing the menu.
import { useDismissibleMenu } from '../../hooks/useDismissibleMenu';
// Import texts and helpers.
import { adminSharedText } from '../../data/admin/adminShared';
import { cn } from '../../utils/cn';

// Classes shared by every entry of the menu.
const itemClass = 'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors hover:bg-alabaster disabled:cursor-not-allowed disabled:opacity-50';

// Three-dot button of a table row or card that opens a small menu with the actions of that row.
// "name" is the readable name of the row, used for the accessible label.
// "items" is a list of { key, label, ariaLabel, icon, onSelect, disabled, title, danger }; "ariaLabel" names the entry together with its row for screen readers; falsy entries are skipped.
// Every entry only reports the choice through its own onSelect handler; the menu runs nothing itself.
export default function RowActionsMenu({ name, items, busy = false }) {
  // Read the icon and the label builder of the menu.
  const { icon: MenuIcon, label: buildLabel } = adminSharedText.rowMenu;
  // Own the open state of the menu.
  const { open, toggle, close, containerRef } = useDismissibleMenu();
  // Keep only the entries that are available for this row.
  const entries = items.filter(Boolean);
  const menuLabel = buildLabel(name);

  // A row without any available action shows no button.
  if (entries.length === 0) return null;

  // Render the button and, when open, the menu.
  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={menuLabel}
        onClick={toggle}
        className={cn('grid size-7 place-items-center rounded-full text-base transition-colors hover:bg-gold-soft', open && 'bg-gold-soft')}
      >
        <MenuIcon aria-hidden="true" />
      </button>
      {open && (
        <ul role="menu" aria-label={menuLabel} className="absolute right-0 top-full z-20 mt-1 w-48 rounded-xl bg-white p-1 shadow-card-hover ring-1 ring-charcoal/5">
          {entries.map(({ key, label, ariaLabel, icon: Icon, onSelect, disabled, title, danger }) => (
            <li key={key} role="none">
              <button
                type="button"
                role="menuitem"
                disabled={busy || disabled}
                title={title}
                aria-label={ariaLabel}
                onClick={() => {
                  close();
                  onSelect();
                }}
                className={cn(itemClass, danger && 'text-red-700 hover:bg-red-50')}
              >
                {Icon && <Icon aria-hidden="true" className={cn('size-4 shrink-0', danger ? 'text-red-600' : 'text-gold-dark')} />}
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
