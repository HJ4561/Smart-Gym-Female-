// Import shared pieces.
import MemberAvatar from "../member-shared/MemberAvatar";
import StatusPill from "../member-shared/StatusPill";
import TopbarMenuLink from "./TopbarMenuLink";
// Import hooks, data and constants.
import { useDismissibleMenu } from "../../hooks/useDismissibleMenu";
import { useLogoutConfirm } from "../../hooks/useLogoutConfirm";
import LogoutConfirmDialog from "../shared/LogoutConfirmDialog";
import { memberLayoutText } from "../../data/member/layout";
import {
  topbarMenuItemClass,
  topbarPanelClass,
} from "../../constants/topbarStyles";
import { cn } from "../../utils/cn";

// Member badge of the top bar with a dropdown that holds the account pages, the support link and the sign out button.
export default function UserMenu({ member, email }) {
  // Own the open state of the dropdown.
  const { open, toggle, close, containerRef } = useDismissibleMenu();
  // Function that signs the member out.
  const { requestLogout, dialogProps } = useLogoutConfirm();
  // Read the texts and the entries of the dropdown.
  const { label, items, help, signOut } = memberLayoutText.userMenu;
  const HelpIcon = help.icon;
  const SignOutIcon = signOut.icon;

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
          <span className="text-xs font-bold leading-none">
            {member.fullName}
          </span>
          <StatusPill tone="dark">{member.tierLabel}</StatusPill>
        </span>
        <MemberAvatar
          name={member.fullName}
          photoUrl={member.photoUrl}
          className="size-8"
        />
      </button>

      {open && (
        <div className={cn(topbarPanelClass, "sm:w-64")}>
          {/* Identity block with the avatar, the name, the email and the plan. */}
          <div className="flex items-center gap-2.5 border-b border-gold-soft/70 px-3 py-3">
            <MemberAvatar
              name={member.fullName}
              photoUrl={member.photoUrl}
              className="size-10"
            />
            <div className="flex min-w-0 flex-col items-start gap-0.5">
              <span className="max-w-full truncate text-xs font-extrabold">
                {member.fullName}
              </span>
              {email && (
                <span className="max-w-full truncate text-[10px] text-muted">
                  {email}
                </span>
              )}
              {member.tierLabel && (
                <StatusPill tone="dark">{member.tierLabel}</StatusPill>
              )}
            </div>
          </div>

          {/* Account pages. */}
          <ul role="menu" aria-label={label} className="p-1">
            {items.map(({ id, label: itemLabel, icon, to }) => (
              <li key={id} role="none">
                <TopbarMenuLink
                  to={to}
                  icon={icon}
                  label={itemLabel}
                  onSelect={close}
                />
              </li>
            ))}
          </ul>

          {/* Support opens a chat with the studio in a new tab, so the member keeps the portal open. */}
          <div className="border-t border-gold-soft/70 p-1">
            <a
              href={help.href}
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              onClick={close}
              className={topbarMenuItemClass}
            >
              <HelpIcon
                aria-hidden="true"
                className="size-4 shrink-0 text-gold-dark"
              />
              {help.label}
            </a>
          </div>

          {/* Sign out ends the session and opens the sign-in page. */}
          <div className="border-t border-gold-soft/70 p-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                close();
                requestLogout();
              }}
              className={cn(
                topbarMenuItemClass,
                "text-red-600 hover:bg-red-50",
              )}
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
