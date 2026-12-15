// Import the icons of the sidebar entries.
import {
  MdGridView,
  MdNotificationsNone,
  MdEventAvailable,
  MdSchedule,
  MdPlayLesson,
  MdGroups,
  MdEvent,
  MdPlayCircleOutline,
  MdStarBorder,
  MdPayments,
  MdPersonOutline,
} from 'react-icons/md';
// Import the coach route constants so no path is hard-coded.
import { COACH_ROUTES } from '../../constants/routes';

// Entries of the coach sidebar, in the order shown to the coach.
// "end" makes a link active only on its exact address; "unreadBadge" marks the link that shows the number of unread notifications.
export const COACH_NAV_LINKS = [
  { label: 'Dashboard', to: COACH_ROUTES.DASHBOARD, icon: MdGridView, end: true },
  { label: 'Notifications', to: COACH_ROUTES.NOTIFICATIONS, icon: MdNotificationsNone, unreadBadge: true },
  { label: '1-on-1 Sessions', to: COACH_ROUTES.SESSIONS, icon: MdEventAvailable },
  { label: 'My Hours', to: COACH_ROUTES.HOURS, icon: MdSchedule },
  { label: 'My Courses', to: COACH_ROUTES.COURSES, icon: MdPlayLesson },
  { label: 'Students', to: COACH_ROUTES.STUDENTS, icon: MdGroups },
  { label: 'My Classes', to: COACH_ROUTES.CLASSES, icon: MdEvent },
  { label: 'Machine Videos', to: COACH_ROUTES.VIDEOS, icon: MdPlayCircleOutline },
  { label: 'Reviews', to: COACH_ROUTES.REVIEWS, icon: MdStarBorder },
  { label: 'Earnings', to: COACH_ROUTES.EARNINGS, icon: MdPayments },
  { label: 'Profile & Security', to: COACH_ROUTES.PROFILE, icon: MdPersonOutline },
];
