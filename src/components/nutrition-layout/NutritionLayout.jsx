// Import the shared shell of the staff portals.
import StaffShell from '../staff-shell/StaffShell';
// Import the loader of the nutritionist notifications, the navigation and the texts.
import { getNutritionNotifications } from '../../api/memberNotifications.api';
import { NUTRITION_NAV_LINKS } from '../../data/nutritionPortal/navigation';
import { nutritionLayoutText } from '../../data/nutritionPortal/layout';
import { NUTRITION_ROUTES } from '../../constants/routes';

// Key under which the browser remembers whether the desktop sidebar is collapsed.
const COLLAPSED_STORAGE_KEY = 'smartgym.nutrition.sidebarCollapsed';

// Frame of every nutrition portal page: the shared staff shell with the entries of the nutritionist.
export default function NutritionLayout() {
  return (
    <StaffShell
      id="nutrition"
      text={nutritionLayoutText}
      links={NUTRITION_NAV_LINKS}
      loader={getNutritionNotifications}
      notificationsPath={NUTRITION_ROUTES.NOTIFICATIONS}
      storageKey={COLLAPSED_STORAGE_KEY}
    />
  );
}
