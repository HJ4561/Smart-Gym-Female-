// Import the icons used by the page.
import { MdEventAvailable, MdEventBusy } from "react-icons/md";

// Texts, icons and options of the "My sessions" page.
export const mySessionsText = {
  // Header of the page.
  header: {
    eyebrow: "1-on-1 coaching",
    eyebrowIcon: MdEventAvailable,
    title: "My sessions",
    highlight: "sessions",
    description:
      "Your booked sessions with coaches. You can cancel up to 24 hours before a session starts.",
  },
  // Tabs that switch between the sessions to come and the past ones.
  tabs: {
    label: "Session lists",
    upcoming: "Upcoming",
    history: "History",
  },
  // Empty states of both tabs.
  empty: {
    icon: MdEventBusy,
    upcomingTitle: "No upcoming sessions",
    upcomingText: "Pick a coach and book your next 1-on-1 session.",
    upcomingAction: "Find a coach",
    historyTitle: "No past sessions yet",
    historyText: "Your completed and cancelled sessions will appear here.",
  },
  // Labels of one session card.
  card: {
    coachFallback: "Coach",
    whenLabel: "When",
    lengthLabel: "Length",
    priceLabel: "Price",
    gymTimeNote: "gym time",
    movedFromPrefix: "Moved from",
    coachNotePrefix: "Note from your coach:",
    minutesSuffix: "min",
    currency: "SAR",
    freeLabel: "Free",
    payLabel: "Pay now",
    heldUntil: "Held until",
    cancelLabel: "Cancel",
    cancelQuestion: "Cancel this session?",
    confirmYes: "Yes, cancel",
    confirmNo: "No",
    cancelError: "We could not cancel this session. Please try again.",
    statusLabels: {
      pending_payment: "Awaiting payment",
      scheduled: "Scheduled",
      completed: "Completed",
      cancelled: "Cancelled",
      no_show: "No show",
    },
    statusTones: {
      pending_payment: "warning",
      scheduled: "neutral",
      completed: "success",
      cancelled: "muted",
      no_show: "danger",
    },
  },
  // Messages of the loading and error states.
  loadingLabel: "Loading your sessions...",
  errorMessage: "We could not load your sessions right now.",
};
