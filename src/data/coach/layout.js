// Import the icons of the account menu.
import { MdLockReset, MdLogout, MdPersonOutline } from 'react-icons/md';
// Import the route constants so no address is written inside a component.
import { COACH_ROUTES, MEMBER_ROUTES } from '../../constants/routes';

// Texts of the coach shell: sidebar, top bar, account menu and the notification centre.
export const coachLayoutText = {
  // Caption under the brand name in the sidebar.
  portalLabel: 'Coach portal',
  // Accessible name of the sidebar navigation.
  navLabel: 'Coach navigation',
  // Accessible names of the menu buttons.
  openMenuLabel: 'Open coach menu',
  closeMenuLabel: 'Close coach menu',
  // Accessible names of the button that collapses the desktop sidebar to icons and expands it again.
  collapseSidebarLabel: 'Collapse sidebar',
  expandSidebarLabel: 'Expand sidebar',
  // Greeting of the top bar; a coach without a name is greeted as "Coach".
  greeting: (firstName) => `Hi, ${firstName || 'Coach'}`,
  // Badge of the notifications link: the accessible label and the text shown above 99.
  unreadBadgeLabel: (count) => `${count} unread`,
  unreadCap: '99+',
  // Sign-out button at the bottom of the sidebar.
  signOutLabel: 'Sign out',
  // Name of the role shown in the account menu.
  roleLabel: 'Coach',
  // Texts and entries of the account dropdown that opens from the coach badge.
  userMenu: {
    // Accessible name of the badge button and of the menu.
    label: 'Account menu',
    // Pages of the account that open inside the portal.
    items: [
      { id: 'profile', label: 'Profile & security', icon: MdPersonOutline, to: COACH_ROUTES.PROFILE },
      { id: 'change-password', label: 'Change password', icon: MdLockReset, to: MEMBER_ROUTES.CHANGE_PASSWORD },
    ],
    // Entry that ends the session.
    signOut: { label: 'Sign out', icon: MdLogout },
  },
  // Texts of the notification centre page.
  notificationsPage: {
    title: 'Notifications',
    highlight: 'Notifications',
    description: 'Updates about your sessions, courses and students.',
    markAllLabel: 'Mark all as read',
  },
};
