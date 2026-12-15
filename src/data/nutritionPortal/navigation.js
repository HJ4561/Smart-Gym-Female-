// Import the icons of the sidebar entries.
import { MdGridView, MdGroups, MdNotificationsNone, MdPersonOutline } from 'react-icons/md';
// Import the route constants so no address is written twice.
import { NUTRITION_ROUTES } from '../../constants/routes';

// Entries of the nutrition portal sidebar, in the order shown to the nutritionist.
// "end" makes a link active only on its exact address; "unreadBadge" marks the link that shows the number of unread notifications.
export const NUTRITION_NAV_LINKS = [
  { label: 'Today', to: NUTRITION_ROUTES.HOME, icon: MdGridView, end: true },
  { label: 'Clients', to: NUTRITION_ROUTES.CLIENTS, icon: MdGroups },
  { label: 'Notifications', to: NUTRITION_ROUTES.NOTIFICATIONS, icon: MdNotificationsNone, unreadBadge: true },
  { label: 'Profile & Security', to: NUTRITION_ROUTES.PROFILE, icon: MdPersonOutline },
];
