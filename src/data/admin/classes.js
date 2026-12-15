// Import the icons used by the classes page.
import { MdCalendarMonth, MdDownload, MdAdd, MdHowToReg, MdBarChart, MdGroup, MdPendingActions, MdVerified, MdEdit, MdGroups, MdClose } from 'react-icons/md';

// Texts, icons, limits and options of the classes page.
export const adminClassesText = {
  // Header of the page.
  header: {
    title: 'SmartGym Classes',
    highlight: 'Classes',
    description: 'Weekly timetable that members can book from their portal.',
    showPausedLabel: 'Show paused',
    downloadLabel: 'Download PDF',
    downloadIcon: MdDownload,
    addLabel: 'Add class',
    addIcon: MdAdd,
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the timetable...',
  errorMessage: 'We could not load the timetable right now.',
  // Six statistic tiles.
  stats: {
    label: 'Class statistics',
    classes: { label: 'Classes a week', icon: MdCalendarMonth, pausedCaption: (count) => `${count} paused` },
    spots: { label: 'Spots booked', icon: MdHowToReg },
    fill: { label: 'Fill rate', icon: MdBarChart },
    full: { label: 'Full classes', icon: MdGroup },
    waitlist: { label: 'On waitlists', icon: MdPendingActions },
    members: { label: 'Members booked', icon: MdVerified },
  },
  // Weekly schedule card.
  schedule: {
    title: 'Weekly schedule',
    allLocationsLabel: 'All locations',
    locationsLabel: 'Filter classes by location',
    locationFilterName: 'Location',
    search: { placeholder: 'Search classes...', label: 'Search classes' },
    // Filters of the timetable besides the location; the first option of each one shows every class.
    filters: {
      category: { name: 'Category', all: 'All categories' },
      level: { name: 'Level', all: 'Any level' },
      coach: { name: 'Coach', all: 'All coaches' },
      paid: {
        name: 'Price',
        all: 'Any price',
        // "value" is what the backend expects for the paid filter.
        options: [
          { value: 'true', label: 'Paid' },
          { value: 'false', label: 'Free' },
        ],
      },
      day: { name: 'Day', all: 'Any day' },
    },
    // Short names of the seven days, Monday first (the position is the day_of_week of the backend).
    weekdays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    // Full names of the seven days, Monday first, for the form select.
    weekdaysLong: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    slotLabel: 'Time',
    daysLabel: 'Day of the week',
    gridLabel: 'Weekly class timetable',
    emptyLabel: 'No class in this slot',
    emptyDay: 'No class on this day.',
    noTimeLabel: 'No time set',
    emptyWeek: 'No classes match your search.',
  },
  // One class tile.
  tile: {
    editLabel: 'Edit',
    editIcon: MdEdit,
    rosterLabel: 'Roster',
    rosterIcon: MdGroups,
    openLabel: 'Open',
    fullLabel: 'Full',
    pausedLabel: 'Paused',
    waitlistSuffix: 'w',
    noTrainer: 'No trainer',
    capacityOnly: (capacity) => `capacity ${capacity}`,
    addLabel: 'Add class at',
  },
  // Texts of the add and edit form.
  form: {
    addTitle: 'Add a class',
    editTitle: 'Edit class',
    create: 'Add class',
    save: 'Save changes',
    editHint: 'Members who booked this class are told about every change.',
    bookedSummary: (booked, capacity) => `${booked}/${capacity} booked`,
    capacityHint: 'Raising the capacity moves waitlisted members in.',
    noTrainerLabel: 'No trainer',
    fields: {
      name: 'Class name',
      category: 'Category',
      level: 'Level',
      day: 'Day',
      startTime: 'Start time',
      duration: 'Duration (minutes)',
      capacity: 'Capacity',
      location: 'Location',
      trainer: 'Trainer',
      pricePerSession: 'Price per session (SAR)',
      fullPrice: 'Whole-class price (SAR)',
      startsOn: 'First session on',
      endsOn: 'Last session on',
      description: 'Description',
      paused: 'Paused (members cannot book this class)',
    },
    // Short hints that sit under the price and date fields.
    hints: {
      pricePerSession: 'Leave empty for a free class.',
      fullPrice: 'Optional. Lets members pay once for all remaining sessions.',
      startsOn: 'Optional.',
      endsOn: 'The class stops after this date.',
    },
    // Heading and note above the price and date fields.
    priceSection: {
      title: 'Price and dates',
      note: 'A paid class is locked for members until they pay: per session, or for the whole class when it has a last day.',
    },
    // Placeholder of the whole-class price field.
    fullPricePlaceholder: 'Empty = per-session price × sessions left',
    // Values that are always offered by the category and level selects, besides the ones of the loaded classes.
    defaults: { category: 'hiit', level: 'all_levels' },
    limits: { name: 80, minDuration: 5, maxDuration: 300, minCapacity: 1, maxCapacity: 200, location: 60, description: 500, priceMaxLength: 10, priceMax: 9999999.99 },
    errors: {
      nameRequired: 'Enter the class name.',
      nameLong: 'The class name may have at most 80 characters.',
      categoryRequired: 'Choose a category.',
      levelRequired: 'Choose a level.',
      dayInvalid: 'Choose a day.',
      startTimeRequired: 'Enter the start time.',
      durationInvalid: 'Enter a whole number of minutes from 5 to 300.',
      capacityInvalid: 'Enter a whole number of spots from 1 to 200.',
      locationLong: 'The location may have at most 60 characters.',
      descriptionLong: 'The description may have at most 500 characters.',
      priceInvalid: 'Enter a price such as 20 or 20.50.',
      fullPriceNeedsSession: 'Set a session price before a whole-class price.',
      dateInvalid: 'Enter a valid date.',
      endBeforeStart: 'The last date cannot be before the first date.',
      endsOnRequired: 'Enter the last session date.',
    },
  },
  // Texts of the prices and offers of paid classes.
  paid: {
    currency: 'SAR',
    rosterPrices: (session, whole) => `Per session: ${session}${whole ? ` · Whole class: ${whole}` : ''}`,
    rosterDates: (from, until) => (from ? `${from} – ${until}` : `Until ${until}`),
    rosterOffer: (sessions, until) => `${sessions} sessions until ${until}`,
    sessionsTitle: 'Paid sessions',
    sessionRow: (date, count) => `${date} · ${count} paid`,
  },
  // Delete question and button of the form panel.
  deleteStep: {
    label: 'Delete class',
    question: (item) => `Delete ${item.name}? The booked members are notified.`,
    confirm: 'Delete class',
  },
  // Texts of the roster panel.
  roster: {
    title: (item) => `Roster of ${item.name}`,
    sectionTitle: 'Roster',
    sectionCount: (booked, waiting) => `${booked} booked, ${waiting} waiting`,
    loadingLabel: 'Loading the roster...',
    errorMessage: 'We could not load the roster right now.',
    closeLabel: 'Close roster',
    closeIcon: MdClose,
    booked: 'Booked',
    waitlist: 'Waitlist',
    other: 'Other',
    empty: 'Nobody yet.',
    countOf: (count, capacity) => (typeof capacity === 'number' ? `${count} of ${capacity}` : String(count)),
    position: (index) => `#${index + 1}`,
    removeLabel: 'Remove',
    removeStep: { question: (name) => `${name} will lose this standing spot.`, confirm: 'Remove member' },
  },
  // Messages shown after actions.
  messages: {
    created: (item) => `${item.name} was added to the timetable.`,
    saved: (item) => `${item.name} was saved.`,
    deleted: (item) => `${item.name} was deleted.`,
    removeDone: 'The member was removed.',
  },
};
