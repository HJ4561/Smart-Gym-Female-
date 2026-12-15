// Import the icons of the sidebar entries.
import {
  MdGridView,
  MdNotificationsNone,
  MdInsights,
  MdFactCheck,
  MdManageHistory,
  MdGroups,
  MdSportsGymnastics,
  MdRestaurant,
  MdBadge,
  MdInventory2,
  MdReceiptLong,
  MdSchedule,
  MdHowToReg,
  MdPersonSearch,
  MdQrCodeScanner,
  MdFitnessCenter,
  MdCalendarMonth,
  MdAccountBalanceWallet,
  MdBarChart,
  MdVerified,
  MdWeb,
  MdArticle,
  MdCardMembership,
  MdMarkEmailUnread,
  MdSettings,
  MdRateReview,
} from 'react-icons/md';
// Import the admin route constants so no path is hard-coded.
import { ADMIN_ROUTES } from '../../constants/routes';

// Entries of the admin sidebar, grouped by section in the order shown to the administrator.
// "built" marks pages that already have their own screen; the others open a neutral placeholder page until their design is added.
// "pendingKey" names the count of requests that wait for a decision; unlike an activity count it stays until the requests are decided.
// "activityKey" names the count of new items that the sidebar shows on the link, when the backend reports one.
export const ADMIN_NAV_GROUPS = [
  {
    label: 'Overview',
    links: [
      { label: 'Dashboard', to: ADMIN_ROUTES.DASHBOARD, icon: MdGridView, built: true },
      { label: 'Notifications', to: ADMIN_ROUTES.NOTIFICATIONS, icon: MdNotificationsNone, built: true },
      { label: 'Approvals', to: ADMIN_ROUTES.APPROVALS, icon: MdFactCheck, built: true, pendingKey: 'approvals' },
      { label: 'Staff Activity', to: ADMIN_ROUTES.STAFF_ACTIVITY, icon: MdManageHistory, built: true },
      { label: 'Insights', to: ADMIN_ROUTES.INSIGHTS, icon: MdInsights, built: true },
    ],
  },
  {
    label: 'Operations',
    links: [
      { label: 'Members', to: ADMIN_ROUTES.MEMBERS, icon: MdGroups, built: true, activityKey: 'members' },
      { label: 'Trainers & Courses', to: ADMIN_ROUTES.TRAINERS_COURSES, icon: MdSportsGymnastics, built: true, activityKey: 'trainers' },
      { label: 'Reviews', to: ADMIN_ROUTES.REVIEWS, icon: MdRateReview, built: true },
      { label: 'Nutrition', to: ADMIN_ROUTES.NUTRITION, icon: MdRestaurant, built: true, activityKey: 'nutrition' },
      { label: 'Staff', to: ADMIN_ROUTES.STAFF, icon: MdBadge, built: true },
      { label: 'Shop Products', to: ADMIN_ROUTES.SHOP_PRODUCTS, icon: MdInventory2, built: true },
      { label: 'Shop Orders', to: ADMIN_ROUTES.SHOP_ORDERS, icon: MdReceiptLong, built: true, activityKey: 'shop-orders' },
      { label: 'Trainer Hours', to: ADMIN_ROUTES.TRAINER_HOURS, icon: MdSchedule, built: true, activityKey: 'trainer-hours' },
    ],
  },
  {
    label: 'Registrations',
    links: [
      { label: 'Registrations', to: ADMIN_ROUTES.REGISTRATIONS, icon: MdHowToReg, built: true, activityKey: 'registrations' },
      { label: 'Member Lookup', to: ADMIN_ROUTES.MEMBER_LOOKUP, icon: MdPersonSearch, built: true },
    ],
  },
  {
    label: 'Facility',
    links: [
      { label: 'Machines & QR', to: ADMIN_ROUTES.MACHINES_QR, icon: MdQrCodeScanner, built: true },
      { label: 'Facilities', to: ADMIN_ROUTES.FACILITIES, icon: MdFitnessCenter, built: true, activityKey: 'facilities' },
      { label: 'Classes', to: ADMIN_ROUTES.CLASSES, icon: MdCalendarMonth, built: true, activityKey: 'classes' },
    ],
  },
  {
    label: 'Finance',
    links: [
      { label: 'Finance', to: ADMIN_ROUTES.FINANCE, icon: MdAccountBalanceWallet, built: true, activityKey: 'finance' },
      { label: 'Reports', to: ADMIN_ROUTES.REPORTS, icon: MdBarChart, built: true },
      { label: 'E-invoicing', to: ADMIN_ROUTES.ZATCA, icon: MdVerified, built: true },
    ],
  },
  {
    label: 'Public website',
    links: [
      { label: 'Site Content', to: ADMIN_ROUTES.SITE_CONTENT, icon: MdWeb, built: true },
      { label: 'Facilities & Articles', to: ADMIN_ROUTES.FACILITIES_ARTICLES, icon: MdArticle, built: true },
      { label: 'Membership Plans', to: ADMIN_ROUTES.MEMBERSHIP_PLANS, icon: MdCardMembership, built: true },
      { label: 'Website Inbox', to: ADMIN_ROUTES.WEBSITE_INBOX, icon: MdMarkEmailUnread, built: true, activityKey: 'site-inbox' },
    ],
  },
  {
    label: 'System',
    links: [{ label: 'Settings', to: ADMIN_ROUTES.SETTINGS, icon: MdSettings, built: true }],
  },
];

// Flat list of every sidebar entry, used to find the name of the current page.
export const ADMIN_NAV_LINKS = ADMIN_NAV_GROUPS.flatMap((group) => group.links);
