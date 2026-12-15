// Import the menu icon.
import { MdMenu } from "react-icons/md";
// Import shared pieces.
import AdminSearchBox from "./AdminSearchBox";
import AdminNotificationsMenu from "./AdminNotificationsMenu";
import AdminUserMenu from "./AdminUserMenu";
// Import hooks, data and constants.
import { useAuthSession } from "../../hooks/useAuthSession";
import { adminLayoutText } from "../../data/admin/layout";
import { topbarButtonClass } from "../../constants/topbarStyles";
import LangSwitch from '../ui/LangSwitch';

// Shared look of the white pills in the top bar.
const chipClass =
  "inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-charcoal shadow-card";

// Sticky top bar: menu button, live gym counter, search, notification dropdown and the account dropdown.
export default function AdminTopbar({ onMenuClick, menuOpen, shell }) {
  // Read the e-mail address of the signed-in staff member for the account dropdown.
  const session = useAuthSession();

  // Render the bar with the left and right groups.
  return (
    <header className="sticky top-0 z-20 print:hidden border-b border-gold-soft/60 bg-cream/95 px-4 backdrop-blur sm:px-6">
      {/* The inner row uses the same width limit as the page content, so both line up on wide screens. */}
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-3">
        {/* Menu button on small screens and the live gym counter. */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            aria-label={adminLayoutText.openMenuLabel}
            aria-expanded={menuOpen}
            aria-controls="admin-sidebar"
            onClick={onMenuClick}
            className={`${topbarButtonClass} lg:hidden`}
          >
            <MdMenu aria-hidden="true" />
          </button>
          {/* The live counter is hidden until the heatmap has answered and whenever it fails. */}
          {typeof shell?.gymNow === "number" && (
            <span className={chipClass}>
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-emerald-500"
              />
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                {adminLayoutText.gymNowLabel}
              </span>
              {shell.gymNow} {adminLayoutText.gymNowSuffix}
            </span>
          )}
        </div>

        {/* Search, notification dropdown and the account dropdown. */}
        <div className="flex items-center gap-2 sm:gap-3">
          <AdminSearchBox />
          <LangSwitch />
          <AdminNotificationsMenu
            alertTotal={shell?.unreadAlerts ?? 0}
            alerts={shell?.alertItems ?? []}
          />
          {shell && (
            <AdminUserMenu admin={shell.admin} email={session?.user?.email} />
          )}
        </div>
      </div>
    </header>
  );
}
