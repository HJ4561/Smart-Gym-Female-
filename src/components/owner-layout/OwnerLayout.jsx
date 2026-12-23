// Import the shared shell of the staff portals.
import StaffShell from '../staff-shell/StaffShell';
// Import the loader of the owner's notifications, the navigation and the texts.
import { getOwnerNotifications } from '../../api/memberNotifications.api';
import { OWNER_NAV_LINKS } from '../../data/ownerPortal/navigation';
import { ownerLayoutText } from '../../data/ownerPortal/layout';
import { OWNER_ROUTES } from '../../constants/routes';

// Key under which the browser remembers whether the desktop sidebar is collapsed.
const COLLAPSED_STORAGE_KEY = 'smartgym.owner.sidebarCollapsed';

// Frame of every owner dashboard page: the shared staff shell with the owner's entries.
export default function OwnerLayout() {
  return (
    <StaffShell
      id="owner"
      text={ownerLayoutText}
      links={OWNER_NAV_LINKS}
      loader={getOwnerNotifications}
      notificationsPath={OWNER_ROUTES.NOTIFICATIONS}
      storageKey={COLLAPSED_STORAGE_KEY}
    />
  );
}
