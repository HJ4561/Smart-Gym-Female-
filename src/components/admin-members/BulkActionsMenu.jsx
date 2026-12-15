// Import the hook that handles opening and dismissing the menu.
import { useDismissibleMenu } from '../../hooks/useDismissibleMenu';
// Import texts and helpers.
import { adminMembersText } from '../../data/admin/members';
import { cn } from '../../utils/cn';

// Button above the table that opens the actions for the selected members; it stays disabled until at least one member is selected.
export default function BulkActionsMenu({ selectedCount, busy, onAction }) {
  // Read the texts and the icon of the button.
  const { label, icon: Icon, menuLabel, selectedSuffix, actions } = adminMembersText.bulk;
  // Own the open state of the menu.
  const { open, toggle, close, containerRef } = useDismissibleMenu();
  // The button needs a selection to work.
  const disabled = selectedCount === 0;

  // Render the button and, when open, the menu.
  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-label={disabled ? label : `${label} (${selectedCount} ${selectedSuffix})`}
        aria-haspopup="menu"
        aria-expanded={open && !disabled}
        onClick={toggle}
        className={cn(
          'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
          disabled ? 'bg-alabaster text-charcoal/60' : 'bg-gold text-charcoal hover:bg-gold-dark',
        )}
      >
        <Icon aria-hidden="true" className="size-4" />
        {label}
        {!disabled && (
          <span className="font-semibold">
            ({selectedCount} {selectedSuffix})
          </span>
        )}
      </button>
      {open && !disabled && (
        <ul role="menu" aria-label={menuLabel} className="absolute left-0 top-full z-20 mt-1 w-44 rounded-xl bg-white p-1 shadow-card-hover ring-1 ring-charcoal/5 sm:left-auto sm:right-0">
          {actions.map(({ id, label: actionLabel, icon: ActionIcon }) => (
            <li key={id} role="none">
              <button
                type="button"
                role="menuitem"
                disabled={busy}
                onClick={() => {
                  close();
                  onAction(id);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors hover:bg-alabaster disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ActionIcon aria-hidden="true" className="size-4 text-gold-dark" />
                {actionLabel}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
