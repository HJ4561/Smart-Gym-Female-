// Import the icons used by the booked sessions tab.
import { MdCheckCircleOutline, MdPersonOff, MdCancel, MdEditCalendar } from 'react-icons/md';

// Texts, icons and options of the booked sessions tab of the trainer hours page.
export const adminTrainerSessionsText = {
  // Messages of the loading and error states of the list.
  listLoadingLabel: 'Loading the booked sessions...',
  listErrorMessage: 'We could not load the booked sessions right now.',
  // Filter chips; "scope" is the value that is sent to the backend.
  filters: [
    { id: 'upcoming', label: 'Upcoming', scope: 'upcoming' },
    { id: 'past', label: 'Past', scope: 'past' },
  ],
  filtersLabel: 'Filter sessions by time',
  filterName: 'Time',
  search: { label: 'Search sessions', placeholder: 'Search member, coach, focus or notes...' },
  statusFilter: { name: 'Status', label: 'Filter sessions by status', allLabel: 'All statuses' },
  // Day range filter: only the sessions from the first day up to the last day, both included, are shown.
  dateRange: { groupLabel: 'Session date range', fromLabel: 'From', toLabel: 'To', orderError: 'The first day must not be after the last day.' },
  trainerFilter: { name: 'Trainer', label: 'Filter sessions by trainer', allLabel: 'All trainers' },
  // Table of sessions.
  table: {
    caption: 'Booked sessions',
    columns: [{ label: 'When' }, { label: 'Trainer' }, { label: 'Member' }, { label: 'Focus' }, { label: 'Amount' }, { label: 'Status' }, { label: 'Actions', align: 'right' }],
    currency: 'SAR',
    minutesSuffix: 'min',
    completeLabel: 'Complete',
    completeIcon: MdCheckCircleOutline,
    noShowLabel: 'No show',
    noShowIcon: MdPersonOff,
    cancelLabel: 'Cancel',
    cancelIcon: MdCancel,
    changeLabel: 'Delay / move / edit',
    changeIcon: MdEditCalendar,
    movedFromPrefix: 'Moved from',
    emptyMessage: 'No sessions match this filter.',
    pageSize: 8,
    paginationLabel: 'Session pages',
    summaryShowing: 'Showing',
    summaryOf: 'of',
    summarySuffix: 'sessions',
  },
  // Labels and tones of the status pills; a status that is not listed shows its readable text on a neutral pill.
  statuses: {
    scheduled: { label: 'Scheduled', tone: 'warning' },
    completed: { label: 'Completed', tone: 'success' },
    no_show: { label: 'No show', tone: 'danger' },
    cancelled: { label: 'Cancelled', tone: 'muted' },
  },
  // Question before a session is cancelled; a paid session also tells about the refund.
  cancelStep: {
    question: (session) => `Cancel the session of ${session.memberName || 'this member'} with ${session.trainerName || 'the trainer'}?`,
    refund: 'The member gets the amount back to the card they paid with (or to locker credit if they paid with it).',
    confirm: 'Cancel session',
    back: 'Keep session',
  },
  // Drawer that delays or moves a session, or edits its details, and tells the member about it.
  change: {
    formLabel: 'Change session',
    tabsLabel: 'Type of change',
    tabs: [
      { id: 'delay', label: 'Delay' },
      { id: 'move', label: 'Move' },
      { id: 'details', label: 'Edit details' },
    ],
    delayLabel: 'Start later by',
    delayOptions: [10, 15, 30, 45, 60],
    delayUnit: 'min',
    dateLabel: 'New date',
    timeLabel: 'New time',
    lengthLabel: 'Length (minutes)',
    focusLabel: 'Focus',
    notesLabel: 'Notes',
    reasonLabel: 'Reason (sent to the member)',
    reasonPlaceholder: 'e.g. Running late from the previous session',
    save: 'Save and tell the member',
    saving: 'Saving...',
    close: 'Close',
    minLength: 5,
    maxLength: 480,
    errors: {
      momentMissing: 'Choose the new date and the new time.',
      momentSame: 'Choose a time that is different from the current one.',
      momentPast: 'Choose a time that has not passed yet.',
      lengthInvalid: 'Enter the length as whole minutes, from 5 to 480.',
    },
  },
  // Messages shown after actions.
  messages: {
    changed: {
      delay: (minutes) => `The session now starts ${minutes} minutes later and the member was told.`,
      move: () => 'The session was moved and the member was told.',
      details: () => 'The session details were updated and the member was told.',
    },
    completed: 'The session is marked as completed.',
    noShow: 'The session is marked as a no show.',
    cancelled: 'The session is cancelled.',
  },
};
