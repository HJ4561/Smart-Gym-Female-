// Import shared pieces.
import MemberAvatar from '../member-shared/MemberAvatar';
import TopbarMenuLink from '../member-layout/TopbarMenuLink';
// Import hooks, data and constants.
import { useDismissibleMenu } from '../../hooks/useDismissibleMenu';
import { useLogoutConfirm } from '../../hooks/useLogoutConfirm';
import LogoutConfirmDialog from '../shared/LogoutConfirmDialog';
import { coachLayoutText } from '../../data/coach/layout';
import { topbarMenuItemClass, topbarPanelClass } from '../../constants/topbarStyles';
import { cn } from '../../utils/cn';

// Build the display name of the coach from the stored user: the full name, otherwise the first and last name joined.
function readDisplayName(user) {
  const full = typeof user?.full_name === 'string' ? user.full_name.trim() : '';
  if (full) return full;
  return [user?.first_name, user?.last_name]
    .filter((part) => typeof part === 'string' && part.trim() !== '')
    .map((part) => part.trim())
    .join(' ');
}

// Coach badge of the top bar with a dropdown that holds the account pages and the sign out button.
export default function CoachUserMenu({ user }) {
  // Own the open state of the dropdown.
  const { open, toggle, close, containerRef } = useDismissibleMenu();
  // Function that signs the coach out.
  const { requestLogout, dialogProps } = useLogoutConfirm();
  // Read the texts and the entries of the dropdown.
  const { label, items, signOut } = coachLayoutText.userMenu;
  const SignOutIcon = signOut.icon;
  // Name and e-mail address of the signed-in coach.
  const name = readDisplayName(user);
  const email = typeof user?.email === 'string' ? user.email : '';

  // Render the badge button and, when open, the dropdown.
  return (
    <div ref={containerRef} className="sm:relative">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className="flex items-center gap-2 rounded-full pl-0.5 focus-visible:outline-gold"
      >
        <span className="hidden flex-col items-end gap-0.5 sm:flex">
          <span className="text-xs font-bold leading-none">{name}</span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-gold-deep">{coachLayoutText.roleLabel}</span>
        </span>
        <MemberAvatar name={name} className="size-8" />
      </button>

      {open && (
        <div className={cn(topbarPanelClass, 'sm:w-64')}>
          {/* Identity block with the avatar, the name, the e-mail address and the role. */}
          <div className="flex items-center gap-2.5 border-b border-gold-soft/70 px-3 py-3">
            <MemberAvatar name={name} className="size-10" />
            <div className="flex min-w-0 flex-col items-start gap-0.5">
              <span className="max-w-full truncate text-xs font-extrabold">{name}</span>
              {email && <span className="max-w-full truncate text-[10px] text-muted">{email}</span>}
              <span className="text-[9px] font-bold uppercase tracking-wider text-gold-deep">{coachLayoutText.roleLabel}</span>
            </div>
          </div>

          {/* Account pages. */}
          <ul role="menu" aria-label={label} className="p-1">
            {items.map(({ id, label: itemLabel, icon, to }) => (
              <li key={id} role="none">
                <TopbarMenuLink to={to} icon={icon} label={itemLabel} onSelect={close} />
              </li>
            ))}
          </ul>

          {/* Sign out ends the session and opens the sign-in page. */}
          <div className="border-t border-gold-soft/70 p-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                close();
                requestLogout();
              }}
              className={cn(topbarMenuItemClass, 'text-red-600 hover:bg-red-50')}
            >
              <SignOutIcon aria-hidden="true" className="size-4 shrink-0" />
              {signOut.label}
            </button>
          </div>
        </div>
      )}

      {/* Confirmation dialog; it lives outside the dropdown so it stays open after the dropdown closes. */}
      <LogoutConfirmDialog {...dialogProps} />
    </div>
  );
}
