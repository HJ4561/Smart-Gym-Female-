// Import the icons of the sidebar entries.
import {
  MdGridView,
  MdNotificationsNone,
  MdFitnessCenter,
  MdPlayLesson,
  MdPlayCircleOutline,
  MdSportsGymnastics,
  MdRestaurant,
  MdShoppingBag,
  MdEvent,
  MdFactCheck,
  MdPersonOutline,
  MdCreditCard,
  MdCardMembership,
  MdEventAvailable,
  MdLocalDining,
} from "react-icons/md";
// Import the member route constants so no path is hard-coded.
import { MEMBER_ROUTES } from "../../constants/routes";

// Entries of the member sidebar, in the order shown to the member.
// "built" marks pages that already have their own screen; the others open a neutral placeholder page until their design is added.
export const MEMBER_NAV_LINKS = [
  {
    label: "Dashboard",
    to: MEMBER_ROUTES.DASHBOARD,
    icon: MdGridView,
    built: true,
  },
  {
    label: "Notifications",
    to: MEMBER_ROUTES.NOTIFICATIONS,
    icon: MdNotificationsNone,
    built: true,
  },
  {
    label: "Machine Guide",
    to: MEMBER_ROUTES.MACHINE_GUIDE,
    icon: MdFitnessCenter,
    built: true,
  },
  {
    label: "Courses",
    to: MEMBER_ROUTES.COURSES,
    icon: MdPlayLesson,
    built: true,
  },
  {
    label: "Player",
    to: MEMBER_ROUTES.PLAYER,
    icon: MdPlayCircleOutline,
    built: true,
  },
  {
    label: "Trainers",
    to: MEMBER_ROUTES.TRAINERS,
    icon: MdSportsGymnastics,
    built: true,
    // Name and description of the coach detail page, which is not designed yet.
    detailLabel: "Trainer profile",
    detailDescription: "Coach details and session booking will appear here.",
  },
  {
    label: "My Sessions",
    to: MEMBER_ROUTES.MY_SESSIONS,
    icon: MdEventAvailable,
    built: true,
  },
  {
    label: "Classes",
    to: MEMBER_ROUTES.CLASSES,
    icon: MdEvent,
    built: true,
  },
  {
    label: "My Nutrition",
    to: MEMBER_ROUTES.MY_NUTRITION,
    icon: MdLocalDining,
    built: true,
  },
  {
    label: "Nutritionists",
    to: MEMBER_ROUTES.NUTRITIONISTS,
    icon: MdRestaurant,
    built: true,
    // Name and description of the specialist detail page, which is not designed yet.
    detailLabel: "Nutritionist profile",
    detailDescription: "Specialist details and plan requests will appear here.",
  },
  {
    label: "Shop",
    to: MEMBER_ROUTES.SHOP,
    icon: MdShoppingBag,
    built: true,
  },
  {
    label: "Attendance",
    to: MEMBER_ROUTES.ATTENDANCE,
    icon: MdFactCheck,
    built: true,
  },
  {
    label: "Profile",
    to: MEMBER_ROUTES.PROFILE,
    icon: MdPersonOutline,
    built: true,
  },
  {
    label: "Membership",
    to: MEMBER_ROUTES.MEMBERSHIP,
    icon: MdCardMembership,
    built: true,
  },
  {
    label: "Payments",
    to: MEMBER_ROUTES.PAYMENTS,
    icon: MdCreditCard,
    built: true,
  },
];
