// Import the icons used by the trainers page.
import {
  MdSportsGymnastics,
  MdVerified,
  MdShield,
  MdCalendarMonth,
  MdArrowForward,
  MdStar,
} from "react-icons/md";

// Texts, icons and options of the trainers page.
export const trainersText = {
  // Header of the page.
  header: {
    eyebrow: "Personal training",
    eyebrowIcon: MdSportsGymnastics,
    title: "Elite trainers",
    highlight: "trainers",
    description:
      "Book a 1-on-1 session with a coach. Pick someone below to see their hours and choose a time.",
  },
  // Summary tiles under the header.
  stats: {
    coaches: "Coaches",
    accepting: "Taking new clients",
    verified: "Verified",
    priceFrom: "Sessions from",
    currency: "SAR",
    emptyValue: "—",
  },
  // Filter chips; the identifier of each chip is the key of its matcher in the directory hook, and "param" is the filter that the chip sends to the backend.
  // A chip without a matcher shows no count.
  filters: [
    { id: "all", label: "All" },
    { id: "accepting", label: "Taking clients", param: "accepting" },
    { id: "verified", label: "Verified", param: "verified" },
    { id: "open", label: "Taking 1-on-1s", param: "open" },
  ],
  filterLabel: "Filter trainers",
  // Search field.
  searchPlaceholder: "Search by name, title or specialty...",
  searchLabel: "Search trainers",
  // Sort control; the options in "serverValues" are sent to the backend, the others are ordered in the browser.
  sort: {
    label: "Sort",
    serverValues: ["rating", "experience", "price"],
    options: [
      { value: "rating", label: "Top rated" },
      { value: "experience", label: "Most experienced" },
      { value: "price", label: "Price: low to high" },
      { value: "name", label: "Name A–Z" },
    ],
  },
  // Specialty chips.
  specialty: {
    anyLabel: "Any specialty",
    groupLabel: "Filter by specialty",
  },
  // Coach card.
  card: {
    verifiedIcon: MdVerified,
    verifiedLabel: "Verified coach",
    acceptingLabel: "Taking new clients",
    notAcceptingLabel: "Not taking new clients",
    starIcon: MdStar,
    newLabel: "New",
    newCoachLabel: "New coach",
    yearsSuffix: "yrs experience",
    weekdaysIcon: MdCalendarMonth,
    arrowIcon: MdArrowForward,
    currency: "SAR",
    sessionSuffix: "/ session",
    freeLabel: "Free",
    noPriceLabel: "—",
    bookLabel: "Book",
    profileLabel: "View profile",
    maxSpecialties: 3,
  },
  // Delay in milliseconds between the last key press in the search field and the request.
  searchDelayMs: 350,
  // Empty state when no coach matches.
  emptyMessage: "No trainers match your search.",
  // Texts of the coaching session list; the cancellation message is used by the sessions hook.
  sessions: {
    title: "My sessions",
    historyTitle: "History",
    gymTimeNote: "gym time",
    payLabel: "Pay now",
    cancelLabel: "Cancel",
    cancelQuestion: "Cancel this session?",
    confirmYes: "Yes, cancel",
    confirmNo: "No",
    heldUntil: "Held until",
    currency: "SAR",
    statusLabels: {
      pending_payment: "Awaiting payment",
      scheduled: "Confirmed",
      cancelled: "Cancelled",
    },
    statusTones: {
      pending_payment: "warning",
      scheduled: "success",
      cancelled: "muted",
    },
    cancelError: "We could not cancel this session. Please try again.",
  },
  // Banner at the bottom.
  concierge: {
    icon: MdShield,
    title: "Exclusive Female Coaching Protocol",
    text: "All coaches maintain international accreditation and adhere to discrete private consultation protocols.",
    prompt: "Need customized allocation?",
    actionLabel: "Contact Head Concierge",
    message:
      "Hello SMARTGYM, I am a member and need help choosing the right coach.",
  },
  // Messages of the loading and error states.
  loadingLabel: "Loading our coaches...",
  errorMessage: "We could not load the coaches right now.",
};
