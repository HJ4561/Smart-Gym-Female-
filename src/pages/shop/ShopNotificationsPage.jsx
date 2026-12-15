// Import the shared notification centre of the staff portals and the texts of the shop portal.
import StaffNotificationsView from '../../components/staff-shell/StaffNotificationsView';
import { shopLayoutText } from '../../data/shop/layout';

// Notification centre of the shop manager.
export default function ShopNotificationsPage() {
  return <StaffNotificationsView text={shopLayoutText.notificationsPage} titleId="shop-notifications-title" />;
}
