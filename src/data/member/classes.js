// Import the icons used by the classes page.
import { MdEvent, MdEventAvailable, MdHourglassEmpty, MdSchedule, MdPerson, MdCheckCircle, MdErrorOutline, MdLock, MdMeetingRoom, MdChatBubbleOutline, MdPlayCircleOutline } from 'react-icons/md';

// Texts, icons and options of the weekly classes page.
export const classesText = {
  // Header of the page.
  header: {
    title: 'Weekly classes',
    highlight: 'classes',
    description: 'Book a weekly spot in a class or join the waitlist.',
  },
  // Three small tiles above the day chips.
  tiles: {
    sectionLabel: 'Class summary',
    total: { label: 'Classes this week', icon: MdEvent, caption: 'On the timetable' },
    booked: { label: 'My bookings', icon: MdEventAvailable, caption: 'Weekly spots held' },
    waitlisted: { label: 'On waitlist', icon: MdHourglassEmpty, caption: 'Waiting for a spot' },
  },
  // Strip with the classes the member holds a place in.
  myClasses: {
    title: 'My classes',
    listLabel: 'Classes I attend',
  },
  // Day chips.
  dayGroupLabel: 'Days of the week',
  // Small marker printed on the chip of the current weekday.
  todayLabel: 'Today',
  // Day names used when the backend does not send seven usable names.
  fallbackDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  // Class card.
  card: {
    timeIcon: MdSchedule,
    trainerIcon: MdPerson,
    roomIcon: MdMeetingRoom,
    trainerPrefix: 'with',
    timeUnknown: 'Time to be announced',
    durationSuffix: 'min',
    // With a known capacity the text reads "8 of 10 spots left", otherwise only the free spots are named.
    spotsLeft: (count, capacity = null) => (capacity ? `${count} of ${capacity} ${capacity === 1 ? 'spot' : 'spots'} left` : `${count} ${count === 1 ? 'spot' : 'spots'} left`),
    fullLabel: 'Full',
    bookedLabel: 'Booked',
    waitlistLabel: (position) => (position === null ? 'Waitlist' : `Waitlist #${position}`),
    bookLabel: 'Book weekly spot',
    waitlistActionLabel: 'Join waitlist',
    cancelBookingLabel: 'Cancel booking',
    leaveWaitlistLabel: 'Leave waitlist',
    confirmLabel: 'Confirm',
    keepLabel: 'Keep',
    // Currency code printed in front of every class price.
    currency: 'SAR',
  },
  // What the coach shares with a booked class: the toggle, the states and the labels of a message or a video.
  posts: {
    showLabel: 'From your coach',
    hideLabel: 'Hide coach posts',
    loadingLabel: 'Loading...',
    emptyLabel: 'Your coach has not shared anything yet.',
    errorLabel: 'We could not load the coach posts right now.',
    watchLabel: 'Watch video',
    forDatePrefix: 'For',
    kindIcons: { message: MdChatBubbleOutline, video: MdPlayCircleOutline },
  },
  // Paid classes: the label of the card, the price lines, the two ways to join and the list of paid sessions.
  paid: {
    pill: 'Paid',
    pillIcon: MdLock,
    priceLine: (price) => `SAR ${price} per session`,
    optionsLabel: 'Ways to join this class',
    wholeOption: ({ price, sessions }) => (sessions ? `Whole class · SAR ${price} · ${sessions} sessions` : `Whole class · SAR ${price}`),
    sessionOption: 'Single session',
    dateLabel: 'Session date',
    // Text of one date box: the free spots of the class on that date.
    dateSpots: (count) => `${count} ${count === 1 ? 'spot' : 'spots'} left`,
    noDates: 'No upcoming dates are available.',
    payLabel: (price) => `Pay SAR ${price}`,
    payUnavailable: 'Choose how to join first.',
    wholeClassPaid: 'Whole class paid',
    wholeClassRefundNote: 'To cancel a whole-class booking, ask the front desk.',
    paidSessionsTitle: 'Your paid sessions',
    cancelSessionLabel: 'Cancel session',
    cancelSessionConfirm: 'Tap again to cancel',
  },
  // Notices after an action.
  notice: {
    successIcon: MdCheckCircle,
    errorIcon: MdErrorOutline,
    bookedFallback: 'Your spot is booked.',
    cancelledFallback: 'Your booking was cancelled.',
    errorFallback: 'We could not update your booking. Please try again.',
    membershipLinkLabel: 'View my membership',
  },
  // Search and filters above the day chips; an empty value of a filter is not sent to the backend.
  search: { placeholder: 'Search by class, coach or room...', label: 'Search classes', delayMs: 350 },
  filters: {
    levelName: 'Level',
    anyLevelLabel: 'Any level',
    categoryName: 'Category',
    anyCategoryLabel: 'Any category',
    trainerName: 'Coach',
    anyTrainerLabel: 'Any coach',
  },
  emptyMatch: 'No classes match your search.',
  // Texts of the empty states, the footnote and the loading and error states.
  emptyDay: 'No classes on this day.',
  emptyWeek: 'No weekly classes are scheduled yet.',
  footnote: 'Booking holds your spot every week until you cancel. All class times are gym time.',
  loadingLabel: 'Loading the timetable...',
  errorMessage: 'We could not load the timetable right now.',
};
