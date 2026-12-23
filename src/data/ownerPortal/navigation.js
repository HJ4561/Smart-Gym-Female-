// Import the icons of the sidebar entries.
import { MdInsights, MdGroups, MdPayments, MdBadge, MdNotificationsNone, MdPersonOutline } from 'react-icons/md';
// Import the route constants so no address is written twice.
import { OWNER_ROUTES } from '../../constants/routes';

// Entries of the owner dashboard sidebar, in the order shown to the owner.
export const OWNER_NAV_LINKS = [
  { label: 'Overview', to: OWNER_ROUTES.HOME, icon: MdInsights, end: true },
  { label: 'Members & visits', to: OWNER_ROUTES.MEMBERS, icon: MdGroups },
  { label: 'Revenue', to: OWNER_ROUTES.REVENUE, icon: MdPayments },
  { label: 'Staff', to: OWNER_ROUTES.STAFF, icon: MdBadge },
  { label: 'Notifications', to: OWNER_ROUTES.NOTIFICATIONS, icon: MdNotificationsNone, unreadBadge: true },
  { label: 'Profile & Security', to: OWNER_ROUTES.ACCOUNT, icon: MdPersonOutline },
];
