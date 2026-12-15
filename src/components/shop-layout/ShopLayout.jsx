// Import the shared shell of the staff portals.
import StaffShell from '../staff-shell/StaffShell';
// Import the loader of the shop notifications, the navigation and the texts.
import { getShopNotifications } from '../../api/memberNotifications.api';
import { SHOP_NAV_LINKS } from '../../data/shop/navigation';
import { shopLayoutText } from '../../data/shop/layout';
import { SHOP_ROUTES } from '../../constants/routes';

// Key under which the browser remembers whether the desktop sidebar is collapsed.
const COLLAPSED_STORAGE_KEY = 'smartgym.shop.sidebarCollapsed';

// Frame of every shop portal page: the shared staff shell with the entries of the shop.
export default function ShopLayout() {
  return (
    <StaffShell
      id="shop"
      text={shopLayoutText}
      links={SHOP_NAV_LINKS}
      loader={getShopNotifications}
      notificationsPath={SHOP_ROUTES.NOTIFICATIONS}
      storageKey={COLLAPSED_STORAGE_KEY}
    />
  );
}
