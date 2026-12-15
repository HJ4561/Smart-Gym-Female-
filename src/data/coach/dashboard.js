// Import the icons of the dashboard tiles.
import { MdEventAvailable, MdGroups, MdPlayLesson, MdHourglassTop, MdStarBorder, MdPayments } from 'react-icons/md';

// Texts, icons and options of the coach dashboard.
export const coachDashboardText = {
  // Header of the page; the description follows the booking switch of the coach.
  header: {
    title: 'Dashboard',
    highlight: 'Dashboard',
    acceptingDescription: "You're taking new clients.",
    notAcceptingDescription: "You're not taking new clients right now.",
    newCourseLabel: '+ New course',
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading your dashboard...',
  errorMessage: 'We could not load your dashboard right now.',
  // Currency shown next to every amount.
  currency: 'SAR',
  // The six number tiles.
  tiles: {
    label: 'Key figures',
    upcoming: { label: 'Upcoming sessions', icon: MdEventAvailable },
    students: { label: 'Active students', icon: MdGroups },
    live: { label: 'Live courses', icon: MdPlayLesson },
    review: { label: 'Courses in review', icon: MdHourglassTop },
    rating: { label: 'Rating', icon: MdStarBorder, reviewsSuffix: 'reviews' },
    earned: { label: 'Earnings (30 days)', icon: MdPayments, caption: 'Last 30 days' },
  },
  // The card with the next 1-on-1 sessions.
  sessions: {
    title: 'Next sessions',
    emptyMessage: 'No upcoming sessions.',
    linkLabel: 'All sessions',
    minutesSuffix: 'min',
    maxItems: 5,
  },
  // The card with the classes of today.
  classes: {
    title: 'Classes today',
    emptyMessage: 'No classes today.',
    linkLabel: 'My classes',
    bookedSuffix: 'booked',
    paidLabel: 'Paid',
  },
  // The card with the newest students.
  students: {
    title: 'New students',
    emptyMessage: 'No new students yet.',
    linkLabel: 'Students',
    joinedWord: 'joined',
    maxItems: 6,
  },
  // The card with the earnings of the last 30 days.
  earnings: {
    title: 'Earnings, last 30 days',
    linkLabel: 'Details',
    parts: [
      { key: 'sessions', label: 'Sessions' },
      { key: 'courses', label: 'Courses' },
      { key: 'videos', label: 'Videos' },
      { key: 'classes', label: 'Classes' },
    ],
    totalLabel: 'Total',
  },
};
