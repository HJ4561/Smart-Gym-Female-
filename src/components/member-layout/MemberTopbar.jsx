// Import the menu icons.
import { MdMenu, MdSchedule } from "react-icons/md";
// Import the dropdown menus of the bar.
import NotificationsMenu from "./NotificationsMenu";
import QuickActionsMenu from "./QuickActionsMenu";
import UserMenu from "./UserMenu";
// Import data, hooks and constants.
import { memberLayoutText } from "../../data/member/layout";
import { useAuthSession } from "../../hooks/useAuthSession";
import { topbarButtonClass } from "../../constants/topbarStyles";
import LangSwitch from '../ui/LangSwitch';

// Shared look of the white pills in the top bar.
const chipClass =
  "inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-charcoal shadow-card";

// Sticky top bar: menu button, live facility pills, notification dropdown, quick actions dropdown and the account dropdown.
export default function MemberTopbar({ onMenuClick, menuOpen, facility }) {
  // Read the signed-in member and the email of the account.
  const session = useAuthSession();
  const member = session?.member;

  // Render the bar with the left and right groups.
  return (
    <header className="sticky top-0 z-20 border-b border-gold-soft/60 bg-cream/95 px-4 backdrop-blur sm:px-6">
      {/* The inner row uses the same width limit as the page content, so both line up on wide screens. */}
      <div className="member-content flex h-14 items-center justify-between gap-3">
        {/* Menu button on small screens and the live facility pills on larger ones. */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            aria-label={memberLayoutText.openMenuLabel}
            aria-expanded={menuOpen}
            aria-controls="member-sidebar"
            onClick={onMenuClick}
            className={`${topbarButtonClass} lg:hidden`}
          >
            <MdMenu aria-hidden="true" />
          </button>
          {facility && (
            <>
              <span className={`${chipClass} hidden sm:inline-flex`}>
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-gold"
                />
                {memberLayoutText.occupancyLabel}: {facility.occupancyPercent}%
                {/* The zone word is shown only when the backend sends one. */}
                {facility.occupancyZone && (
                  <span className="hidden font-normal text-muted md:inline">
                    ({facility.occupancyZone})
                  </span>
                )}
              </span>
              {/* The peak hours pill is shown only when the backend knows the busiest hours. */}
              {facility.peakHours && (
                <span className={`${chipClass} hidden md:inline-flex`}>
                  <MdSchedule
                    aria-hidden="true"
                    className="size-3.5 text-muted"
                  />
                  {memberLayoutText.peakHoursLabel}: {facility.peakHours}
                </span>
              )}
            </>
          )}
        </div>

        {/* Notification dropdown, quick actions dropdown and the account dropdown. */}
        <div className="flex items-center gap-2 sm:gap-3">
          <LangSwitch />
          <NotificationsMenu />
          <QuickActionsMenu />
          {member && <UserMenu member={member} email={session?.user?.email} />}
        </div>
      </div>
    </header>
  );
}
