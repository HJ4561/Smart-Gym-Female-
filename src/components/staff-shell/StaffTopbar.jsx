// Import the menu icon.
import { MdMenu } from 'react-icons/md';
// Import shared pieces.
import NotificationsMenu from '../member-layout/NotificationsMenu';
import StaffUserMenu from './StaffUserMenu';
// Import hooks, data and constants.
import { useAuthSession } from '../../hooks/useAuthSession';
import { topbarButtonClass } from '../../constants/topbarStyles';
import LangSwitch from '../ui/LangSwitch';

// Read the first name of the signed-in staff member: the stored first name, otherwise the first word of the full name, otherwise an empty text.
function readFirstName(user) {
  const first = typeof user?.first_name === 'string' ? user.first_name.trim() : '';
  if (first) return first;
  const full = typeof user?.full_name === 'string' ? user.full_name.trim() : '';
  return full.split(/\s+/)[0] ?? '';
}

// Sticky top bar of a staff portal: menu button, greeting, notification dropdown and the account dropdown.
// "text" holds the texts of the portal, "id" the prefix of the element ids and "notificationsPath" the address of the notification centre.
export default function StaffTopbar({ id, text, notificationsPath, onMenuClick, menuOpen }) {
  // Read the signed-in staff member from the session.
  const session = useAuthSession();
  const user = session?.user;

  // Render the bar with the left and right groups.
  return (
    <header className="sticky top-0 z-20 print:hidden border-b border-gold-soft/60 bg-cream/95 px-4 backdrop-blur sm:px-6">
      {/* The inner row uses the same width limit as the page content, so both line up on wide screens. */}
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-3">
        {/* Menu button on small screens and the greeting. */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            aria-label={text.openMenuLabel}
            aria-expanded={menuOpen}
            aria-controls={`${id}-sidebar`}
            onClick={onMenuClick}
            className={`${topbarButtonClass} lg:hidden`}
          >
            <MdMenu aria-hidden="true" />
          </button>
          <p className="truncate text-xs font-bold sm:text-sm">{text.greeting(readFirstName(user))}</p>
        </div>

        {/* Notification dropdown and the account dropdown. */}
        <div className="flex items-center gap-2 sm:gap-3">
          <LangSwitch />
          <NotificationsMenu viewAllPath={notificationsPath} />
          {user && <StaffUserMenu user={user} text={text} />}
        </div>
      </div>
    </header>
  );
}
