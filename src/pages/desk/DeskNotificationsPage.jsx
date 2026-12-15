// Import the shared notification centre of the staff portals and the texts of the front desk.
import StaffNotificationsView from '../../components/staff-shell/StaffNotificationsView';
import { deskLayoutText } from '../../data/desk/layout';

// Notification centre of the front desk.
export default function DeskNotificationsPage() {
  return <StaffNotificationsView text={deskLayoutText.notificationsPage} titleId="desk-notifications-title" />;
}
