// Import the router link.
import { Link } from "react-router-dom";
// Import shared pieces.
import MemberAvatar from "../member-shared/MemberAvatar";
import TopbarMenuLink from "../member-layout/TopbarMenuLink";
// Import hooks, data and constants.
import { useDismissibleMenu } from "../../hooks/useDismissibleMenu";
import { useLogoutConfirm } from "../../hooks/useLogoutConfirm";
import LogoutConfirmDialog from "../shared/LogoutConfirmDialog";
import { adminLayoutText } from "../../data/admin/layout";
import {
  topbarMenuItemClass,
  topbarPanelClass,
} from "../../constants/topbarStyles";
import { cn } from "../../utils/cn";

// Administrator badge of the top bar with a dropdown that holds the account pages, the link to the public website and the sign out button.
export default function AdminUserMenu({ admin, email }) {
  // Own the open state of the dropdown.
  const { open, toggle, close, containerRef } = useDismissibleMenu();
  // Function that signs the staff member out.
  const { requestLogout, dialogProps } = useLogoutConfirm();
  // Read the texts and the entries of the dropdown.
  const { label, items, website, signOut } = adminLayoutText.userMenu;
  const WebsiteIcon = website.icon;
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
          <span className="text-xs font-bold leading-none">{admin.name}</span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-gold-deep">
            {admin.role}
          </span>
        </span>
        <MemberAvatar name={admin.name} className="size-8" />
      </button>

      {open && (
        <div className={cn(topbarPanelClass, "sm:w-64")}>
          {/* Identity block with the avatar, the name, the email and the role. */}
          <div className="flex items-center gap-2.5 border-b border-gold-soft/70 px-3 py-3">
            <MemberAvatar name={admin.name} className="size-10" />
            <div className="flex min-w-0 flex-col items-start gap-0.5">
              <span className="max-w-full truncate text-xs font-extrabold">
                {admin.name}
              </span>
              {email && (
                <span className="max-w-full truncate text-[10px] text-muted">
                  {email}
                </span>
              )}
              {admin.role && (
                <span className="text-[9px] font-bold uppercase tracking-wider text-gold-deep">
                  {admin.role}
                </span>
              )}
            </div>
          </div>

          {/* Account pages and the public website. */}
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
            <li role="none">
              {/* The website opens in a new tab, so the admin area stays open. */}
              <Link
                to={website.to}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={close}
                className={topbarMenuItemClass}
              >
                <WebsiteIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-gold-dark"
                />
                {website.label}
              </Link>
            </li>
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
