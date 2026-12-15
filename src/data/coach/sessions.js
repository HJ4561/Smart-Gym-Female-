// Import the icons of the session rows.
import { MdAccessTime, MdCalendarToday, MdCancel, MdCheckCircleOutline, MdEventRepeat, MdFitnessCenter, MdPayments, MdPersonOff } from 'react-icons/md';

// Texts, icons and options of the 1-on-1 sessions page of the coach.
export const coachSessionsText = {
  // Header of the page.
  header: {
    title: '1-on-1 Sessions',
    highlight: '1-on-1',
    description: 'Members book 60-minute slots inside your weekly hours. Mark each session after it starts.',
  },
  // Messages of the loading and error states of the list.
  loadingLabel: 'Loading your sessions...',
  errorMessage: 'We could not load your sessions right now.',
  // Tabs; "scope" is the value that is sent to the backend.
  tabs: {
    label: 'Session views',
    items: [
      { id: 'upcoming', label: 'Upcoming', scope: 'upcoming' },
      { id: 'past', label: 'Past', scope: 'past' },
    ],
  },
  // Message of an empty list, per tab; the filtered text is used while a search or a filter is set.
  emptyMessages: { upcoming: 'No upcoming sessions.', past: 'No past sessions.' },
  emptyFilteredMessage: 'No sessions match your search or filters.',
  // Search field and filters of the toolbar; the first status option stands for "all" and sends no filter.
  search: { placeholder: 'Search member or focus...', label: 'Search sessions' },
  filters: {
    statusName: 'Status',
    statusOptions: [
      { value: '', label: 'Any status' },
      { value: 'scheduled', label: 'Scheduled' },
      { value: 'completed', label: 'Completed' },
      { value: 'no_show', label: 'No-show' },
      { value: 'cancelled', label: 'Cancelled' },
    ],
    groupLabel: 'Session date range',
    fromLabel: 'From',
    toLabel: 'To',
    orderError: 'The first day must not be after the last day.',
  },
  // Labels of the row and of the list.
  row: {
    currency: 'SAR',
    minutesSuffix: 'min',
    completeLabel: 'Complete',
    noShowLabel: 'No-show',
    cancelLabel: 'Cancel',
    changeLabel: 'Delay / move / edit',
    markHint: 'Available once the session has started.',
    movedFromPrefix: 'Moved from',
    listLabel: 'Sessions',
    // Icons of the facts and of the action buttons of a row.
    icons: { moment: MdCalendarToday, duration: MdAccessTime, amount: MdPayments, focus: MdFitnessCenter, complete: MdCheckCircleOutline, noShow: MdPersonOff, change: MdEventRepeat, cancel: MdCancel },
    // Colour classes of the four action buttons; each colour tells what the action does.
    buttonTones: {
      complete: 'bg-emerald-600 text-white hover:bg-emerald-700',
      noShow: 'bg-amber-100 text-amber-900 hover:bg-amber-200',
      change: 'bg-gold-soft text-charcoal hover:bg-gold/40',
      cancel: 'bg-red-50 text-red-700 hover:bg-red-100',
    },
    // Colour of the edge of a row for every status.
    accents: { scheduled: 'border-amber-400', completed: 'border-emerald-500', no_show: 'border-red-500', cancelled: 'border-charcoal/25' },
    accentFallback: 'border-gold-soft',
  },
  // Labels and tones of the status pills; a status that is not listed shows its readable text on a neutral pill.
  statuses: {
    scheduled: { label: 'Scheduled', tone: 'warning' },
    completed: { label: 'Completed', tone: 'success' },
    no_show: { label: 'No-show', tone: 'danger' },
    cancelled: { label: 'Cancelled', tone: 'muted' },
  },
  // Question before a session is cancelled.
  cancelStep: {
    question: (session) => `Cancel this session? ${session.memberName || 'The member'} is refunded to the card.`,
    confirm: 'Yes, cancel',
    back: 'Keep it',
  },
  // Messages shown after actions.
  messages: {
    completed: 'Session marked as completed.',
    noShow: 'Session marked as no-show.',
    cancelled: 'Session cancelled.',
  },
  // Pagination of the list in the browser.
  pagination: {
    pageSize: 8,
    label: 'Session pages',
    showing: 'Showing',
    of: 'of',
    suffix: 'sessions',
  },
};
