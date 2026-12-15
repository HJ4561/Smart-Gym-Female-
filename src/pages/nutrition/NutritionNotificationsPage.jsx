// Import the shared notification centre of the staff portals and the texts of the nutrition portal.
import StaffNotificationsView from '../../components/staff-shell/StaffNotificationsView';
import { nutritionLayoutText } from '../../data/nutritionPortal/layout';

// Notification centre of the nutritionist.
export default function NutritionNotificationsPage() {
  return <StaffNotificationsView text={nutritionLayoutText.notificationsPage} titleId="nutrition-notifications-title" />;
}
