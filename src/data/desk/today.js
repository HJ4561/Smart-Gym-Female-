// Import the icons of the home page.
import { MdLogin, MdHowToReg, MdPersonAddAlt1, MdGroups, MdEvent, MdMarkEmailUnread, MdMeetingRoom, MdBadge, MdSearch, MdRefresh, MdVerifiedUser, MdInfoOutline } from 'react-icons/md';
// Import the route constants and the module keys.
import { DESK_ROUTES } from '../../constants/routes';
import { DESK_MODULES } from '../../constants/deskModules';

// Texts, icons and options of the home page of the front desk.
export const deskTodayText = {
  // Header of the page.
  header: {
    title: 'Front desk today',
    highlight: 'today',
    description: 'What is waiting at the desk and where to go next.',
    refreshLabel: 'Refresh',
    refreshIcon: MdRefresh,
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the front desk...',
  errorMessage: 'We could not load the figures of the day right now.',
  // Counter tiles; "module" names the front-desk module the counter belongs to and "to" the page that opens from the tile.
  counters: {
    label: 'Figures of the day',
    items: [
      { key: 'signupsWaiting', module: DESK_MODULES.REGISTRATIONS, label: 'Signups waiting', caption: 'From the website', icon: MdHowToReg, to: DESK_ROUTES.REGISTRATIONS },
      { key: 'checkedInNow', module: DESK_MODULES.GATE, label: 'In the gym now', caption: 'Open check-ins', icon: MdLogin, to: DESK_ROUTES.GATE },
      { key: 'checkInsToday', module: DESK_MODULES.GATE, label: 'Check-ins today', caption: 'Since opening', icon: MdMeetingRoom, to: DESK_ROUTES.GATE },
      { key: 'firstVisitsWaiting', module: DESK_MODULES.GATE, label: 'First visits waiting', caption: 'Iqama and face to check', icon: MdVerifiedUser, to: DESK_ROUTES.GATE },
      { key: 'walkInsToday', module: DESK_MODULES.WALK_IN, label: 'Walk-ins today', caption: 'Signed up at the desk', icon: MdPersonAddAlt1, to: DESK_ROUTES.WALK_IN },
    ],
  },
  // Quick search of the entrance.
  lookup: {
    title: 'Find a member',
    inputLabel: 'Iqama number or scanned pass',
    placeholder: 'Iqama number or scanned pass',
    inputIcon: MdBadge,
    submitLabel: 'Open entrance',
    submitIcon: MdSearch,
    emptyError: 'Enter an Iqama number or scan a member pass.',
  },
  // Shortcut cards; every card appears only when its module is ticked.
  links: {
    title: 'Your desk',
    items: [
      { module: DESK_MODULES.GATE, label: 'Entrance', description: 'Look a member up, check them in and out.', icon: MdMeetingRoom, to: DESK_ROUTES.GATE },
      { module: DESK_MODULES.REGISTRATIONS, label: 'Website signups', description: 'Approve or reject the signups that came from the website.', icon: MdHowToReg, to: DESK_ROUTES.REGISTRATIONS },
      { module: DESK_MODULES.WALK_IN, label: 'Add a walk-in', description: 'Sign up a person who is standing at the desk.', icon: MdPersonAddAlt1, to: DESK_ROUTES.WALK_IN },
      { module: DESK_MODULES.MEMBERS, label: 'Members', description: 'Search the members and open their file.', icon: MdGroups, to: DESK_ROUTES.MEMBERS },
      { module: DESK_MODULES.CLASSES, label: 'Classes', description: 'The weekly timetable and the roster of every class.', icon: MdEvent, to: DESK_ROUTES.CLASSES },
      { module: DESK_MODULES.INBOX, label: 'Website messages', description: 'Read the messages sent through the contact form.', icon: MdMarkEmailUnread, to: DESK_ROUTES.INBOX },
    ],
  },
  // Message shown when no module is ticked for the account.
  noModules: {
    icon: MdInfoOutline,
    title: 'No front-desk module yet',
    text: 'An admin has not ticked any front-desk module for your account. Ask an admin to tick the ones you need.',
  },
};
