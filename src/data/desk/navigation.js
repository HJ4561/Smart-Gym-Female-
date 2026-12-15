// Import the icons of the sidebar entries.
import { MdGridView, MdMeetingRoom, MdHowToReg, MdPersonAddAlt1, MdGroups, MdEvent, MdMarkEmailUnread, MdNotificationsNone, MdPersonOutline } from 'react-icons/md';
// Import the route constants and the module keys so no value is written twice.
import { DESK_ROUTES } from '../../constants/routes';
import { DESK_MODULES } from '../../constants/deskModules';

// Entries of the front desk sidebar, in the order shown to the receptionist.
// "module" names the front-desk module that must be ticked for the entry to appear; entries without a module are always available.
// "end" makes a link active only on its exact address; "unreadBadge" marks the link that shows the number of unread notifications.
export const DESK_NAV_LINKS = [
  { label: 'Today', to: DESK_ROUTES.HOME, icon: MdGridView, end: true },
  { label: 'Entrance', to: DESK_ROUTES.GATE, icon: MdMeetingRoom, module: DESK_MODULES.GATE },
  { label: 'Website signups', to: DESK_ROUTES.REGISTRATIONS, icon: MdHowToReg, module: DESK_MODULES.REGISTRATIONS },
  { label: 'Add a walk-in', to: DESK_ROUTES.WALK_IN, icon: MdPersonAddAlt1, module: DESK_MODULES.WALK_IN },
  { label: 'Members', to: DESK_ROUTES.MEMBERS, icon: MdGroups, module: DESK_MODULES.MEMBERS },
  { label: 'Classes', to: DESK_ROUTES.CLASSES, icon: MdEvent, module: DESK_MODULES.CLASSES },
  { label: 'Website messages', to: DESK_ROUTES.INBOX, icon: MdMarkEmailUnread, module: DESK_MODULES.INBOX },
  { label: 'Notifications', to: DESK_ROUTES.NOTIFICATIONS, icon: MdNotificationsNone, unreadBadge: true },
  { label: 'Profile & Security', to: DESK_ROUTES.ACCOUNT, icon: MdPersonOutline },
];
