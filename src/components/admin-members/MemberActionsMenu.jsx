// Import the hook that handles opening and dismissing the menu.
import { useDismissibleMenu } from '../../hooks/useDismissibleMenu';
// Import texts and helpers.
import { adminMembersText } from '../../data/admin/members';
import { cn } from '../../utils/cn';

// Classes shared by every entry of the menu.
const itemClass = 'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors hover:bg-alabaster disabled:cursor-not-allowed disabled:opacity-50';

// List the kinds of actions that fit the state of a member.
function availableKinds(member) {
  const hasMembership = member.status !== 'none';
  const kinds = [];
  if (hasMembership) kinds.push('extend');
  if (hasMembership && member.status !== 'frozen' && member.status !== 'expired') kinds.push('freeze');
  if (member.status === 'frozen') kinds.push('unfreeze');
  kinds.push('message', 'reset_password', 'reset_2fa', 'edit', 'file');
  kinds.push(member.isActive ? 'deactivate' : 'reactivate', 'delete');
  return kinds;
}

// Three-dot button of a member row that opens a small menu with the actions that fit the state of the member; it reports the chosen kind and runs nothing itself.
export default function MemberActionsMenu({ member, busy, onSelect }) {
  // Read the texts and the icons of the menu.
  const { menu, table } = adminMembersText;
  const { actionsLabel, actionsIcon: ActionsIcon } = table;
  // Own the open state of the menu.
  const { open, toggle, close, containerRef } = useDismissibleMenu();

  // Render the button and, when open, the menu.
  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${actionsLabel} ${member.fullName}`}
        onClick={toggle}
        className={cn('grid size-7 place-items-center rounded-full text-base transition-colors hover:bg-gold-soft', open && 'bg-gold-soft')}
      >
        <ActionsIcon aria-hidden="true" />
      </button>
      {open && (
        <ul role="menu" aria-label={`${actionsLabel} ${member.fullName}`} className="absolute right-0 top-full z-20 mt-1 w-48 rounded-xl bg-white p-1 shadow-card-hover ring-1 ring-charcoal/5">
          {availableKinds(member).map((kind) => {
            const { label, icon: Icon, danger } = menu[kind];
            return (
              <li key={kind} role="none">
                <button
                  type="button"
                  role="menuitem"
                  disabled={busy}
                  onClick={() => {
                    close();
                    onSelect(kind);
                  }}
                  className={cn(itemClass, danger && 'text-red-700 hover:bg-red-50')}
                >
                  <Icon aria-hidden="true" className={cn('size-4', danger ? 'text-red-700' : 'text-gold-dark')} />
                  {label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
