// Import the icons used by the trainer hours page.
import { MdDownload, MdGroups, MdSchedule, MdEventAvailable, MdPayments, MdCalendarMonth, MdEdit, MdAdd, MdSearch } from 'react-icons/md';

// Texts, icons and options of the trainer hours page.
export const adminTrainerHoursText = {
  // Header of the page.
  header: {
    title: 'Trainer hours',
    highlight: 'hours',
    description: 'Weekly hours, prices and booked sessions of each trainer.',
    downloadLabel: 'Download Schedule (PDF)',
    downloadIcon: MdDownload,
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the trainer hours...',
  errorMessage: 'We could not load the trainer hours right now.',
  // Four statistic tiles.
  stats: {
    label: 'Trainer hours statistics',
    currency: 'SAR',
    trainers: { label: 'Trainers', icon: MdGroups, caption: 'Private trainers' },
    capacity: { label: 'Weekly capacity', icon: MdSchedule, unit: 'h', caption: 'Bookable hours per week' },
    upcoming: { label: 'Upcoming sessions', icon: MdEventAvailable, caption: 'Booked 1:1 sessions' },
    rate: { label: 'Average rate', icon: MdPayments, caption: 'Average 1:1 hourly rate', empty: '—' },
  },
  // Tabs and the name search.
  tabs: {
    label: 'Trainer hours sections',
    items: [
      { id: 'hours', label: 'Booking hours' },
      { id: 'sessions', label: 'Booked sessions', icon: MdCalendarMonth },
    ],
  },
  search: { icon: MdSearch, placeholder: 'Search name, email or title...', label: 'Search trainers by name' },
  // Filter of trainers who take clients; "value" is what the backend expects and the first option shows every trainer.
  acceptingFilter: {
    name: 'Clients',
    options: [
      { value: '', label: 'All trainers' },
      { value: 'true', label: 'Taking clients' },
      { value: 'false', label: 'Not taking clients' },
    ],
  },
  emptyMessage: 'No trainers match your search.',
  // Short and long names of the seven days; the week starts on Monday.
  days: [
    { short: 'Mon', long: 'Monday' },
    { short: 'Tue', long: 'Tuesday' },
    { short: 'Wed', long: 'Wednesday' },
    { short: 'Thu', long: 'Thursday' },
    { short: 'Fri', long: 'Friday' },
    { short: 'Sat', long: 'Saturday' },
    { short: 'Sun', long: 'Sunday' },
  ],
  // Card of one trainer.
  card: {
    upcomingSuffix: 'upcoming',
    takingLabel: 'Taking clients',
    notTakingLabel: 'Not taking clients',
    oneOnOneOn: '1:1 on',
    oneOnOneOff: '1:1 off',
    dayOff: 'Day off',
    dayOffShort: 'Off',
    hoursSuffix: 'h',
    weeklyPrefix: 'Weekly hours:',
    rateLabel: '1:1 hourly rate',
    currency: 'SAR',
    rateUnit: '/ hr',
    editLabel: 'Edit hours',
    editIcon: MdEdit,
  },
  // Texts of the hours editor.
  editor: {
    title: 'Edit hours',
    daysLabel: 'Day of the week',
    rate: 'Hourly rate (SAR)',
    accepting: 'Taking clients',
    offers1on1: 'Offers 1:1 sessions',
    dayOff: 'Day off',
    dayOffShort: 'Off',
    hoursSuffix: 'h',
    addWindow: 'Add window',
    addIcon: MdAdd,
    removeWindow: 'Remove window',
    start: 'start',
    end: 'end',
    applyToAll: 'Apply to all days',
    save: 'Save hours',
    saving: 'Saving...',
    cancel: 'Cancel',
    maxWindows: 3,
    maxRate: 10000,
  },
  // Messages of the checks that run before a request is sent.
  errors: {
    rateInvalid: 'Enter a rate from 0 to 10000 with at most two decimals.',
    windowIncomplete: (day) => `${day}: choose a start and an end for every window.`,
    windowOrder: (day) => `${day}: every window must start before it ends.`,
    windowOverlap: (day) => `${day}: the windows may not overlap.`,
    windowsMany: (day) => `${day}: use at most 3 windows.`,
  },
  // Messages shown after actions.
  messages: {
    saved: (trainer) => `The hours of ${trainer.name} were saved.`,
  },
};
