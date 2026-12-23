// Import the icons of the account menu.
import { MdLockReset, MdLogout, MdPersonOutline } from 'react-icons/md';
// Import the route constants so no address is written inside a component.
import { MEMBER_ROUTES, OWNER_ROUTES } from '../../constants/routes';

// Texts of the owner dashboard shell: sidebar, top bar, account menu and the notification centre.
export const ownerLayoutText = {
  portalLabel: 'Owner dashboard',
  navLabel: 'Owner navigation',
  openMenuLabel: 'Open owner menu',
  closeMenuLabel: 'Close owner menu',
  collapseSidebarLabel: 'Collapse sidebar',
  expandSidebarLabel: 'Expand sidebar',
  greeting: (firstName) => `Hi, ${firstName || 'there'}`,
  unreadBadgeLabel: (count) => `${count} unread`,
  unreadCap: '99+',
  signOutLabel: 'Sign out',
  roleLabel: 'Owner',
  userMenu: {
    label: 'Account menu',
    items: [
      { id: 'account', label: 'Profile & security', icon: MdPersonOutline, to: OWNER_ROUTES.ACCOUNT },
      { id: 'change-password', label: 'Change password', icon: MdLockReset, to: MEMBER_ROUTES.CHANGE_PASSWORD },
    ],
    signOut: { label: 'Sign out', icon: MdLogout },
  },
  notificationsPage: {
    title: 'Notifications',
    highlight: 'Notifications',
    description: 'Anything the gym needs you to see.',
    markAllLabel: 'Mark all as read',
  },
};
