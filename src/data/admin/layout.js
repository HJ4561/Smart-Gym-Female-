// Import the icons of the top bar menus.
import {
  MdArrowForward,
  MdDoneAll,
  MdLockReset,
  MdLogout,
  MdPublic,
  MdSettings,
  MdVerifiedUser,
} from "react-icons/md";
// Import the route constants so no address is written inside a component.
import { ADMIN_ROUTES, MEMBER_ROUTES, ROUTES } from "../../constants/routes";

// Texts of the admin shell: sidebar and top bar.
export const adminLayoutText = {
  // Caption under the brand name in the sidebar.
  portalLabel: "Admin Command",
  // Accessible name of the sidebar navigation.
  navLabel: "Admin navigation",
  // Accessible names of the menu buttons.
  openMenuLabel: "Open admin menu",
  closeMenuLabel: "Close admin menu",
  // Accessible names of the button that collapses the desktop sidebar to icons and expands it again.
  collapseSidebarLabel: "Collapse sidebar",
  expandSidebarLabel: "Expand sidebar",
  // Badge on a sidebar link that has new items: the accessible label and the text shown above 99.
  activityBadgeLabel: (count) => `${count > 99 ? '99+' : count} new`,
  activityCap: '99+',
  // Badge on a sidebar link whose requests wait for a decision: the accessible label.
  pendingBadgeLabel: (count) => `${count > 99 ? '99+' : count} waiting`,
  // Texts of the API health card in the sidebar.
  apiLabel: "API",
  apiOnline: "Online",
  apiOffline: "Offline",
  responseTimeLabel: "Response time",
  // Link at the bottom of the sidebar.
  websiteLabel: "Back to website",
  // Texts of the live gym counter in the top bar.
  gymNowLabel: "Gym now",
  gymNowSuffix: "in",
  // Texts of the search box in the top bar.
  searchPlaceholder: "Search members, Iqama, orders...",
  searchLabel: "Search the admin area",
  searchShortcut: "Ctrl K",
  // Accessible name of the bell and the text shown on the badge when there are more than 99 alerts.
  alertsLabel: "Alerts",
  alertsOverflow: "99+",
  // Role text shown under the name of the signed-in staff member.
  roleLabels: { admin: "Administrator", manager: "Manager" },
  // Texts of the notification dropdown that opens from the bell.
  notificationsMenu: {
    // Heading of the dropdown and the word placed after the unread count in its badge.
    title: "Notifications",
    newSuffix: "new",
    // Button that marks every notification as read.
    markAllLabel: "Mark all read",
    markAllIcon: MdDoneAll,
    // Group of the latest notifications and the messages shown when it is empty or could not be loaded.
    newHeading: "New",
    emptyMessage: "No notifications yet.",
    errorMessage: "We could not load the notifications.",
    // Group of the work that waits for the staff and the message shown when nothing waits.
    attentionHeading: "Needs attention",
    attentionEmptyMessage: "Nothing needs attention right now.",
    // Link at the bottom that opens the full notification centre.
    viewAllLabel: "View all notifications",
    viewAllIcon: MdArrowForward,
    // Number of the latest notifications shown inside the dropdown.
    previewCount: 3,
    // Accessible names of the two lists.
    newListLabel: "Latest notifications",
    attentionListLabel: "Items that need attention",
    // Time between two quiet reloads of the notifications while the tab is visible.
    refreshIntervalMs: 60000,
  },
  // Texts and entries of the account dropdown that opens from the administrator badge.
  userMenu: {
    // Accessible name of the badge button and of the menu.
    label: "Account menu",
    // Pages of the account that open inside the portal.
    items: [
      {
        id: "settings",
        label: "System settings",
        icon: MdSettings,
        to: ADMIN_ROUTES.SETTINGS,
      },
      {
        id: "two-factor",
        label: "2-step verification",
        icon: MdVerifiedUser,
        to: ADMIN_ROUTES.SETTINGS,
      },
      {
        id: "change-password",
        label: "Change password",
        icon: MdLockReset,
        to: MEMBER_ROUTES.CHANGE_PASSWORD,
      },
    ],
    // Entry that opens the public website in a new tab, so the admin area stays open.
    website: { label: "Open public website", icon: MdPublic, to: ROUTES.HOME },
    // Entry that ends the session.
    signOut: { label: "Sign out", icon: MdLogout },
  },
  // Texts of the notification centre page.
  notificationsPage: {
    title: "Notifications",
    highlight: "Notifications",
    description:
      "Latest activity from members, signups, orders and the system.",
    markAllLabel: "Mark all as read",
  },
  // Messages and group names of the global search result list.
  searchResultsLabel: "Search results",
  searching: "Searching…",
  noResults: "No results",
  searchError: "Search is not available right now.",
  searchGroups: {
    members: "Members",
    registrations: "Signups",
    orders: "Orders",
    machines: "Machines",
  },
};
