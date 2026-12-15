// Import the sidebar entries, whose labels double as the names of the pages in the trail.
import { MEMBER_NAV_LINKS } from './member/navigation';
import { ADMIN_NAV_LINKS } from './admin/navigation';
// Import the route constants so no address is written inside the data.
import { ADMIN_ROUTES, MEMBER_ROUTES } from '../constants/routes';

// Texts of the breadcrumb trail.
export const breadcrumbText = {
  // Accessible name of the trail.
  navLabel: 'Breadcrumb',
  // Name of the page of one coach or specialist, whose own name is not part of the address.
  detailLabel: 'Details',
};

// Pages of the member area that have no sidebar entry; "parent" is the address of the page that leads to them.
const MEMBER_EXTRA_PAGES = [
  { to: MEMBER_ROUTES.TRAINER_DETAIL, label: breadcrumbText.detailLabel, parent: MEMBER_ROUTES.TRAINERS },
  { to: MEMBER_ROUTES.NUTRITIONIST_DETAIL, label: breadcrumbText.detailLabel, parent: MEMBER_ROUTES.NUTRITIONISTS },
  { to: MEMBER_ROUTES.PAYMENT_RESULT, label: 'Payment result', parent: MEMBER_ROUTES.PAYMENTS },
];

// Description of each area: the name and the address of its first crumb and every page that can appear in the trail.
export const breadcrumbAreas = {
  member: {
    rootLabel: 'Member',
    rootTo: MEMBER_ROUTES.DASHBOARD,
    pages: [...MEMBER_NAV_LINKS.map(({ label, to }) => ({ label, to })), ...MEMBER_EXTRA_PAGES],
  },
  admin: {
    rootLabel: 'Admin',
    rootTo: ADMIN_ROUTES.DASHBOARD,
    pages: [...ADMIN_NAV_LINKS.map(({ label, to }) => ({ label, to }))],
  },
};
