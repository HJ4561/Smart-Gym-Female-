// Import the icons used by the notification centre.
import { MdDoneAll, MdMarkEmailUnread, MdInbox, MdPriorityHigh, MdCalendarToday, MdCheckCircle, MdMilitaryTech, MdCreditScore, MdPlayCircle, MdMonitorHeart, MdEventAvailable, MdFitnessCenter, MdSettings, MdArrowForward, MdAccountBalanceWallet, MdPlayArrow, MdInsights, MdCalendarMonth, MdPersonOutline, MdDeleteOutline, MdTune } from 'react-icons/md';

// Texts and icons of the notification centre.
export const notificationsText = {
  // Header of the page.
  header: {
    title: 'Notification center',
    highlight: 'center',
    description: 'Your latest alerts about training, payments and rewards.',
    markAllLabel: 'Mark all as read',
    markAllIcon: MdDoneAll,
  },
  // Summary cards above the feed; the numbers are calculated from the notifications.
  stats: {
    unread: { label: 'Unread alerts', icon: MdMarkEmailUnread, caption: 'New updates' },
    // The backend returns the latest 100 notifications at most, so a list of that length gets its own caption.
    total: { label: 'Total logged', icon: MdInbox, caption: 'Recorded', limit: 100, limitCaption: 'Latest 100 alerts' },
    action: { label: 'Action required', icon: MdPriorityHigh, caption: 'Needs attention' },
    today: { label: 'Received today', icon: MdCalendarToday, caption: "Today's pulses" },
    sectionLabel: 'Notification summary',
  },
  // Filter chips that always exist; the chips of the categories are built from the loaded notifications.
  fixedFilters: [
    { id: 'all', label: 'All' },
    { id: 'unread', label: 'Unread' },
  ],
  // Day range of the filters: the notifications from the first day up to the last day, both included, are listed.
  dateRange: { groupLabel: 'Notification date range', fromLabel: 'From', toLabel: 'To', orderError: 'The first day must not be after the last day.' },
  filterGroupLabel: 'Filter notifications',
  filterName: 'Show',
  // Search field.
  searchPlaceholder: 'Search alerts...',
  searchLabel: 'Search notifications',
  // Feed panel.
  feed: {
    title: 'Activity feed',
    totalSuffix: 'total',
    markAllLabel: 'Mark all as read',
    markAllIcon: MdCheckCircle,
    emptyMessage: 'No notifications match your filter.',
    unreadLabel: 'Unread',
    highPriorityLabel: 'High priority',
  },
  // Buttons of one notification.
  markReadLabel: 'Mark as read',
  deleteLabel: 'Delete notification',
  deleteIcon: MdDeleteOutline,
  // Pagination below the feed.
  pagination: {
    pageSize: 5,
    previous: 'Previous',
    next: 'Next',
    label: 'Notification pages',
    summary: 'Showing your latest alerts',
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading notifications...',
  errorMessage: 'We could not load your notifications right now.',
  // Message shown above the feed when reading, deleting or marking notifications fails.
  actionErrorMessage: 'We could not update your notifications. Please try again.',
  // Card with the five notification preferences.
  preferences: {
    icon: MdTune,
    title: 'Notification preferences',
    description: 'Choose how the gym may reach you.',
    loadingLabel: 'Loading your preferences...',
    loadError: 'We could not load your notification preferences.',
    saveError: 'We could not save this preference. Please try again.',
    retryLabel: 'Try again',
    switches: [
      { key: 'push', label: 'Push', description: 'Alerts on your phone or browser.' },
      { key: 'email', label: 'Email', description: 'Updates sent to your email address.' },
      { key: 'whatsapp', label: 'WhatsApp', description: 'Messages sent to your WhatsApp number.' },
      { key: 'sms', label: 'SMS', description: 'Text messages to your mobile number.' },
      { key: 'marketing', label: 'Marketing offers', description: 'Offers, news and promotions.' },
    ],
  },
  // Look of every notification kind: icon, badge text and the style of its action button.
  kinds: {
    achievement: { icon: MdMilitaryTech, badge: 'Achievement', actionVariant: 'primary', actionIcon: MdArrowForward },
    payment: { icon: MdCreditScore, badge: 'Payment', actionVariant: 'dark', actionIcon: MdAccountBalanceWallet },
    course: { icon: MdPlayCircle, badge: 'Courses', actionVariant: 'light', actionIcon: MdPlayArrow },
    recovery: { icon: MdMonitorHeart, badge: 'Recovery', actionVariant: 'soft', actionIcon: MdInsights },
    schedule: { icon: MdEventAvailable, badge: 'Schedule', actionVariant: 'soft', actionIcon: MdCalendarMonth },
    workout: { icon: MdFitnessCenter, badge: 'Workout', actionVariant: 'soft', actionIcon: MdArrowForward },
    system: { icon: MdSettings, badge: 'System', actionVariant: 'soft', actionIcon: MdPersonOutline },
  },
  // Kind of every backend category, keyed by the lower-cased category; any other category uses the system look.
  categoryKinds: {
    workout: 'workout',
    workouts: 'workout',
    course: 'course',
    courses: 'course',
    recovery: 'recovery',
    nutrition: 'recovery',
    payment: 'payment',
    payments: 'payment',
    shop: 'payment',
    order: 'payment',
    orders: 'payment',
    achievement: 'achievement',
    achievements: 'achievement',
    class: 'schedule',
    classes: 'schedule',
    schedule: 'schedule',
    booking: 'schedule',
  },
};
