// Import the icons used by the insights page.
import { MdGroups, MdPersonAdd, MdPersonOff, MdDomainVerification, MdFitnessCenter, MdAvTimer, MdHowToReg, MdEventRepeat, MdRestaurant, MdIosShare, MdSchedule, MdArrowForward, MdInfoOutline, MdInventory2, MdInbox, MdMail, MdPayments, MdReceiptLong, MdEvent, MdWarning, MdShoppingBag, MdLocalShipping, MdPendingActions } from 'react-icons/md';

// Icons for the Material icon names that the backend sends with alerts and suggested actions; unknown names use the neutral info icon.
const attentionIcons = {
  how_to_reg: MdHowToReg,
  event_repeat: MdEventRepeat,
  restaurant: MdRestaurant,
  inventory_2: MdInventory2,
  inbox: MdInbox,
  mail: MdMail,
  payments: MdPayments,
  receipt_long: MdReceiptLong,
  event: MdEvent,
  today: MdEvent,
  groups: MdGroups,
  person_add: MdPersonAdd,
  person_off: MdPersonOff,
  warning: MdWarning,
  shopping_bag: MdShoppingBag,
  local_shipping: MdLocalShipping,
  pending_actions: MdPendingActions,
  fitness_center: MdFitnessCenter,
  schedule: MdSchedule,
};

// Texts, icons and options of the membership insights page.
export const adminInsightsText = {
  // Header of the page.
  header: {
    title: 'Membership Insights',
    highlight: 'Insights',
    description: 'How your membership is doing, from live data.',
    updatedIcon: MdSchedule,
    updatedPrefix: 'Updated',
    exportLabel: 'Export Report',
    exportIcon: MdIosShare,
    exportFileName: 'smartgym-membership-insights.csv',
    exportHeader: ['Metric', 'Value'],
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the insights...',
  errorMessage: 'We could not load the insights right now.',
  // Six statistic tiles.
  stats: {
    label: 'Membership statistics',
    active: { label: 'Active members', icon: MdGroups, caption: 'accounts', ofWord: 'of' },
    joined: { label: 'New members', icon: MdPersonAdd, caption: 'last 30 days' },
    lapsed: { label: 'Lapsed', icon: MdPersonOff, caption: 'ended in 90 days, unrenewed' },
    visited: { label: 'Visited gym', icon: MdDomainVerification, captionSuffix: 'active, last 30d' },
    visits: { label: 'Visits', icon: MdFitnessCenter, caption: 'last 30 days total', footerPrefix: '~', footerSuffix: 'per day' },
    duration: { label: 'Average visit', icon: MdAvTimer, unit: 'min', caption: 'checked-out visits', unknown: '–' },
  },
  // Needs attention list.
  attention: {
    title: 'Needs attention',
    itemsSuffix: 'items',
    note: 'Triaged by priority',
    priorityLabels: { high: 'High', medium: 'Medium', low: 'Low' },
    arrowIcon: MdArrowForward,
    // Label of the button of an alert, which has no label of its own.
    openLabel: 'Open',
    // Text shown when nothing waits for an administrator.
    emptyMessage: 'Nothing needs attention right now.',
    // Icon lookup by Material icon name and the icon used for any other name.
    icons: attentionIcons,
    fallbackIcon: MdInfoOutline,
  },
  // The two monthly charts.
  charts: {
    joined: {
      eyebrow: 'Last 12 months',
      title: 'New members per month',
      totalLabel: 'Annual sum',
      legend: [
        { label: 'Earlier months', swatchClass: 'bg-gold' },
        { label: 'Current month', swatchClass: 'bg-gold-dark' },
      ],
    },
    lapsed: {
      eyebrow: 'Last 12 months',
      title: 'Memberships ended per month',
      totalLabel: 'Annual sum',
      legend: [
        { label: 'Earlier months', swatchClass: 'bg-muted' },
        { label: 'Current month', swatchClass: 'bg-gold-dark' },
      ],
    },
    totalPrefix: 'Total',
  },
};
