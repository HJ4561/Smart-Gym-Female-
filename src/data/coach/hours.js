// Import the icon of the add button.
import { MdAdd } from 'react-icons/md';
// Import the names of the seven days that the admin hours page already uses.
import { adminTrainerHoursText } from '../admin/trainerHours';

// Texts, icons and options of the My Hours page of the coach.
export const coachHoursText = {
  // Header of the page.
  header: {
    title: 'My Hours',
    highlight: 'Hours',
    description: 'Members book 60-minute slots inside these hours (gym time).',
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading your hours...',
  errorMessage: 'We could not load your hours right now.',
  // Note about the price, which only the gym can change; "{amount}" is the rate with its currency.
  priceNote: (amount) => `The price per session (${amount}) is set by the gym.`,
  currency: 'SAR',
  // Note below the editor.
  ruleNote: 'Changing hours never cancels sessions that are already booked.',
  // Labels of the two switches.
  toggles: {
    label: 'Booking settings',
    accepting: 'Accepting new clients',
    acceptingHint: 'Members can start new bookings with you.',
    offers1on1: 'Offer 1-on-1 sessions',
    offers1on1Hint: 'Members can book 1-on-1 sessions inside your hours.',
  },
  // Names of the seven days, shared with the admin hours page; the week starts on Monday.
  days: adminTrainerHoursText.days,
  // Labels of the editor.
  editor: {
    label: 'Weekly hours',
    dayOff: 'Day off',
    addWindow: 'Add window',
    addIcon: MdAdd,
    removeWindow: 'Remove window',
    start: 'start',
    end: 'end',
    applyToAll: 'Copy first day to all',
    save: 'Save hours',
    saving: 'Saving...',
    maxWindows: 3,
  },
  // Message shown after a successful save.
  saved: 'Hours saved.',
};
