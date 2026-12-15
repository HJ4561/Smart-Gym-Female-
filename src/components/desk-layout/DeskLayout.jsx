// Import React helpers.
import { useMemo } from 'react';
// Import the shared shell of the staff portals.
import StaffShell from '../staff-shell/StaffShell';
// Import the loader of the front desk notifications, the context, the hooks, the navigation and the texts.
import { getDeskNotifications } from '../../api/memberNotifications.api';
import { DeskAccessContext } from '../../context/deskAccess.context';
import { useStaffAccount } from '../../hooks/useStaffAccount';
import { DESK_NAV_LINKS } from '../../data/desk/navigation';
import { deskLayoutText } from '../../data/desk/layout';
import { DESK_ROUTES } from '../../constants/routes';

// Key under which the browser remembers whether the desktop sidebar is collapsed.
const COLLAPSED_STORAGE_KEY = 'smartgym.desk.sidebarCollapsed';

// Frame of every front desk page: the shared staff shell with the entries of the ticked modules; it also loads the modules of the receptionist once and shares them with the module routes and the pages.
export default function DeskLayout() {
  // Load the modules the admin ticked for this receptionist; the modules kept in the session are used while the answer is on its way.
  const { modules, loading: modulesLoading } = useStaffAccount();
  const access = useMemo(() => ({ modules, loading: modulesLoading }), [modules, modulesLoading]);
  // Only the modules the admin ticked appear in the menu.
  const links = DESK_NAV_LINKS.filter((link) => !link.module || modules.includes(link.module));

  // Render the shell around the page content.
  return (
    <DeskAccessContext.Provider value={access}>
      <StaffShell
        id="desk"
        text={deskLayoutText}
        links={links}
        loader={getDeskNotifications}
        notificationsPath={DESK_ROUTES.NOTIFICATIONS}
        storageKey={COLLAPSED_STORAGE_KEY}
      />
    </DeskAccessContext.Provider>
  );
}
