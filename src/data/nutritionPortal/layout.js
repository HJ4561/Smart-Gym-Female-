// Import the icons of the account menu.
import { MdLockReset, MdLogout, MdPersonOutline } from 'react-icons/md';
// Import the route constants so no address is written inside a component.
import { MEMBER_ROUTES, NUTRITION_ROUTES } from '../../constants/routes';

// Texts of the nutrition portal shell: sidebar, top bar, account menu and the notification centre.
export const nutritionLayoutText = {
  // Caption under the brand name in the sidebar.
  portalLabel: 'Nutrition portal',
  // Accessible name of the sidebar navigation.
  navLabel: 'Nutrition navigation',
  // Accessible names of the menu buttons.
  openMenuLabel: 'Open nutrition menu',
  closeMenuLabel: 'Close nutrition menu',
  // Accessible names of the button that collapses the desktop sidebar to icons and expands it again.
  collapseSidebarLabel: 'Collapse sidebar',
  expandSidebarLabel: 'Expand sidebar',
  // Greeting of the top bar; a nutritionist without a name is greeted as "there".
  greeting: (firstName) => `Hi, ${firstName || 'there'}`,
  // Badge of the notifications link: the accessible label and the text shown above 99.
  unreadBadgeLabel: (count) => `${count} unread`,
  unreadCap: '99+',
  // Sign-out button at the bottom of the sidebar.
  signOutLabel: 'Sign out',
  // Name of the role shown in the account menu.
  roleLabel: 'Nutritionist',
  // Texts and entries of the account dropdown that opens from the badge.
  userMenu: {
    label: 'Account menu',
    items: [
      { id: 'account', label: 'Profile & security', icon: MdPersonOutline, to: NUTRITION_ROUTES.PROFILE },
      { id: 'change-password', label: 'Change password', icon: MdLockReset, to: MEMBER_ROUTES.CHANGE_PASSWORD },
    ],
    signOut: { label: 'Sign out', icon: MdLogout },
  },
  // Texts of the notification centre page.
  notificationsPage: {
    title: 'Notifications',
    highlight: 'Notifications',
    description: 'Approvals of your work and anything the gym needs you to see.',
    markAllLabel: 'Mark all as read',
  },
};
