// Import the icons of the account menu.
import { MdLockReset, MdLogout, MdPersonOutline } from 'react-icons/md';
// Import the route constants so no address is written inside a component.
import { DESK_ROUTES, MEMBER_ROUTES } from '../../constants/routes';

// Texts of the front desk shell: sidebar, top bar, account menu and the notification centre.
export const deskLayoutText = {
  // Caption under the brand name in the sidebar.
  portalLabel: 'Front desk',
  // Accessible name of the sidebar navigation.
  navLabel: 'Front desk navigation',
  // Accessible names of the menu buttons.
  openMenuLabel: 'Open front desk menu',
  closeMenuLabel: 'Close front desk menu',
  // Accessible names of the button that collapses the desktop sidebar to icons and expands it again.
  collapseSidebarLabel: 'Collapse sidebar',
  expandSidebarLabel: 'Expand sidebar',
  // Greeting of the top bar; a receptionist without a name is greeted as "there".
  greeting: (firstName) => `Hi, ${firstName || 'there'}`,
  // Badge of the notifications link: the accessible label and the text shown above 99.
  unreadBadgeLabel: (count) => `${count} unread`,
  unreadCap: '99+',
  // Sign-out button at the bottom of the sidebar.
  signOutLabel: 'Sign out',
  // Name of the role shown in the account menu.
  roleLabel: 'Front desk',
  // Message shown while the modules of the account are loading.
  loadingLabel: 'Loading the front desk...',
  // Texts and entries of the account dropdown that opens from the badge.
  userMenu: {
    label: 'Account menu',
    items: [
      { id: 'account', label: 'Profile & security', icon: MdPersonOutline, to: DESK_ROUTES.ACCOUNT },
      { id: 'change-password', label: 'Change password', icon: MdLockReset, to: MEMBER_ROUTES.CHANGE_PASSWORD },
    ],
    signOut: { label: 'Sign out', icon: MdLogout },
  },
  // Texts of the notification centre page.
  notificationsPage: {
    title: 'Notifications',
    highlight: 'Notifications',
    description: 'Updates about signups, entrance and messages at the front desk.',
    markAllLabel: 'Mark all as read',
  },
};
