// Import the icons of the top bar menus.
import {
  MdQrCodeScanner,
  MdBadge,
  MdPlayCircleOutline,
  MdRestaurant,
  MdShoppingBag,
  MdAccountBalanceWallet,
  MdPersonOutline,
  MdLockReset,
  MdCreditCard,
  MdFactCheck,
  MdNotificationsNone,
  MdHelpOutline,
  MdLogout,
  MdDoneAll,
  MdArrowForward,
} from "react-icons/md";
// Import the route constants and the WhatsApp link builder so no address is written inside a component.
import { MEMBER_ROUTES, MEMBER_ANCHORS } from "../../constants/routes";
import { getWhatsAppLink } from "../../config/siteConfig";

// Texts of the member shell: sidebar, top bar and placeholder pages.
export const memberLayoutText = {
  // Small caption under the brand name in the sidebar.
  portalLabel: "Member Portal",
  // Accessible name of the sidebar navigation.
  navLabel: "Member navigation",
  // Accessible names of the menu buttons.
  openMenuLabel: "Open member menu",
  closeMenuLabel: "Close member menu",
  // Accessible names of the button that collapses the desktop sidebar to icons and expands it again.
  collapseSidebarLabel: "Collapse sidebar",
  expandSidebarLabel: "Expand sidebar",
  // Title of the facility card in the sidebar.
  facilityTitle: "Facility status",
  // Words for the facility states.
  facilityOnline: "Online",
  facilityOffline: "Offline",
  // Label of the capacity meter.
  capacityLabel: "Capacity",
  // Prefix of the occupancy pill in the top bar.
  occupancyLabel: "Occupancy",
  // Prefix of the peak hours pill in the top bar.
  peakHoursLabel: "Peak hours",
  // Accessible names of the top bar buttons.
  notificationsLabel: "Notifications",
  preferencesLabel: "Preferences",
  // Texts of the sidebar footer links.
  logoutLabel: "Log out",
  websiteLabel: "Back to website",
  // Texts of the notification dropdown that opens from the bell.
  notificationsMenu: {
    // Heading of the dropdown.
    title: "Notifications",
    // Word placed after the unread count in the heading badge.
    newSuffix: "new",
    // Button that marks every notification as read.
    markAllLabel: "Mark all read",
    markAllIcon: MdDoneAll,
    // Link at the bottom that opens the full notification centre.
    viewAllLabel: "View all notifications",
    viewAllIcon: MdArrowForward,
    // Message shown when the member has no notification.
    emptyMessage: "You are all caught up.",
    // Message shown when the notifications could not be loaded.
    errorMessage: "We could not load your notifications.",
    // Number of the latest notifications shown inside the dropdown.
    previewCount: 5,
    // Accessible name of the list of notifications.
    listLabel: "Latest notifications",
  },
  // Texts and entries of the quick actions dropdown that opens from the preferences button.
  quickActions: {
    // Heading of the dropdown and accessible name of its button.
    title: "Quick actions",
    // Entries of the dropdown; an entry without a destination is a button that is connected later.
    items: [
      { id: "scan-qr", label: "Scan Machine QR", icon: MdQrCodeScanner },
      {
        id: "show-pass",
        label: "Show My Pass",
        icon: MdBadge,
        to: MEMBER_ANCHORS.DIGITAL_PASS,
      },
      {
        id: "course-player",
        label: "Course Player",
        icon: MdPlayCircleOutline,
        to: MEMBER_ROUTES.PLAYER,
      },
      {
        id: "log-meal",
        label: "Log Meal",
        icon: MdRestaurant,
        to: MEMBER_ANCHORS.LOG_MEAL,
      },
      {
        id: "open-shop",
        label: "Open Shop",
        icon: MdShoppingBag,
        to: MEMBER_ROUTES.SHOP,
      },
      {
        id: "top-up-credit",
        label: "Locker Credit (coming soon)",
        icon: MdAccountBalanceWallet,
        to: MEMBER_ANCHORS.TOP_UP_CREDIT,
      },
    ],
  },
  // Texts and entries of the account dropdown that opens from the member badge.
  userMenu: {
    // Accessible name of the badge button and of the menu.
    label: "Account menu",
    // Entries of the first group.
    items: [
      {
        id: "profile",
        label: "My Profile",
        icon: MdPersonOutline,
        to: MEMBER_ROUTES.PROFILE,
      },
      {
        id: "digital-pass",
        label: "Digital Pass",
        icon: MdBadge,
        to: MEMBER_ANCHORS.DIGITAL_PASS,
      },
      {
        id: "change-password",
        label: "Change Password",
        icon: MdLockReset,
        to: MEMBER_ROUTES.CHANGE_PASSWORD,
      },
      {
        id: "membership-payments",
        label: "Membership & Payments",
        icon: MdCreditCard,
        to: MEMBER_ROUTES.MEMBERSHIP,
      },
      {
        id: "attendance",
        label: "Attendance History",
        icon: MdFactCheck,
        to: MEMBER_ROUTES.ATTENDANCE,
      },
      {
        id: "notifications",
        label: "Notifications",
        icon: MdNotificationsNone,
        to: MEMBER_ROUTES.NOTIFICATIONS,
      },
    ],
    // Support entry; it opens a WhatsApp chat with the studio in a new tab.
    help: {
      label: "Help & Support",
      icon: MdHelpOutline,
      href: getWhatsAppLink(
        "Hello SMARTGYM, I am a member and I need help with my account.",
      ),
    },
    // Entry that ends the session.
    signOut: { label: "Sign Out", icon: MdLogout },
  },
  // Message shown while a member page is loading.
  loadingLabel: "Loading page...",
  // Content of the placeholder page shown for member pages that are not designed yet.
  placeholder: {
    titleSuffix: "is on its way",
    action: "Back to dashboard",
  },
};
