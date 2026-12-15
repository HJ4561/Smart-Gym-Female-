// Import the icons of the home page.
import { MdGroups, MdAssignmentLate, MdPauseCircleOutline, MdHourglassEmpty, MdRefresh } from 'react-icons/md';
// Import the route constants and the address builder.
import { NUTRITION_ROUTES } from '../../constants/routes';

// Address of the client list for one status of the plans.
const clientsWith = (status) => `${NUTRITION_ROUTES.CLIENTS}?status=${status}`;

// Texts, icons and options of the home page of the nutrition portal.
export const nutritionTodayText = {
  // Header of the page.
  header: {
    title: 'Today',
    highlight: 'Today',
    description: 'New plans to set up, your clients and their progress. Plans you set go straight to the member.',
    refreshLabel: 'Refresh',
    refreshIcon: MdRefresh,
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading your clients...',
  errorMessage: 'We could not load your figures right now.',
  // Counter tiles; "key" names the figure of the statistics model and "to" the filtered client list that opens from the tile.
  counters: {
    label: 'Figures of your clients',
    items: [
      { key: 'activeClients', label: 'Active clients', icon: MdGroups, to: clientsWith('active') },
      { key: 'toReview', label: 'Plans to review', icon: MdAssignmentLate, to: clientsWith('to_review'), tone: 'warning' },
      { key: 'paused', label: 'Paused', icon: MdPauseCircleOutline, to: clientsWith('paused') },
      { key: 'awaitingPayment', label: 'Awaiting payment', icon: MdHourglassEmpty, to: NUTRITION_ROUTES.CLIENTS },
    ],
  },
  // Panel with the plans that wait for the nutritionist.
  review: {
    title: 'Plans to review',
    seeAllLabel: 'See all',
    seeAllTo: clientsWith('to_review'),
    loadingLabel: 'Loading the plans...',
    errorMessage: 'We could not load the plans right now.',
    empty: 'You’re up to date — no new plans to set up.',
    openLabel: 'Set up',
    noGoal: 'No goal set',
    limit: 6,
  },
};
