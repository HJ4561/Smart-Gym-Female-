// Import the icons of the client pages.
import { MdSearch, MdEdit, MdAdd, MdEventAvailable, MdLocalFireDepartment, MdWaterDrop, MdOpacity, MdArrowBack } from 'react-icons/md';
// Import the route constants.
import { NUTRITION_ROUTES } from '../../constants/routes';

// Texts, icons and options of the list of clients and the page of one client.
export const nutritionClientsText = {
  // Header of the list page.
  header: {
    title: 'Clients',
    highlight: 'Clients',
    description: 'Members with a plan from you. Open one to see their meals, scans and progress, and adjust their plan.',
  },
  // Status tabs; "status" is the value sent to the backend and an empty value lists every client.
  tabs: {
    label: 'Filter clients by plan status',
    items: [
      { id: 'all', label: 'All', status: undefined },
      { id: 'active', label: 'Active', status: 'active' },
      { id: 'to_review', label: 'To review', status: 'to_review' },
      { id: 'paused', label: 'Paused', status: 'paused' },
      { id: 'completed', label: 'Completed', status: 'completed' },
      { id: 'archived', label: 'Archived', status: 'archived' },
    ],
  },
  search: { placeholder: 'Search name or email...', label: 'Search clients', icon: MdSearch },
  // Messages and columns of the list.
  loadingLabel: 'Loading your clients...',
  errorMessage: 'We could not load your clients right now.',
  empty: 'No clients match this view.',
  caption: 'Clients',
  columns: [{ label: 'Client' }, { label: 'Goal' }, { label: 'Daily target' }, { label: 'Meals logged (14 days)' }, { label: 'Status' }],
  emptyValue: '—',
  statusLabels: { active: 'Active', to_review: 'To review', paused: 'Paused', completed: 'Completed', archived: 'Archived' },
  // The page of one client.
  detail: {
    allClientsLabel: 'All clients',
    allClientsIcon: MdArrowBack,
    allClientsTo: NUTRITION_ROUTES.CLIENTS,
    loadingLabel: 'Loading the client...',
    errorMessage: 'We could not load this client right now.',
    noName: 'Client',
    seoSuffix: 'Client',
    // Tiles above the sections; "of" is the window of days of the meals.
    stats: {
      label: 'Progress of the client',
      daysLogged: { label: (days) => `Days logged (of ${days})`, icon: MdEventAvailable },
      calories: { label: 'Average calories', icon: MdLocalFireDepartment },
      protein: { label: 'Average protein (g)', icon: MdWaterDrop },
      water: { label: 'Average water (ml)', icon: MdOpacity },
    },
    plans: {
      title: 'Plans',
      empty: 'No plan yet.',
      adjustLabel: 'Adjust',
      adjustIcon: MdEdit,
      noName: 'Nutrition plan',
      targetsLine: (plan) => {
        const part = (prefix, value) => (value === null ? null : `${prefix} ${value} g`);
        return [plan.goalLabel, plan.calories === null ? null : `${plan.calories} kcal`, part('P', plan.protein), part('C', plan.carbs), part('F', plan.fats), plan.waterMl === null ? null : `${plan.waterMl} ml`].filter(Boolean).join(' · ');
      },
    },
    scans: {
      title: 'Body scans',
      addLabel: 'Add result',
      addIcon: MdAdd,
    },
    meals: {
      title: 'Meals, last 14 days',
      empty: 'No meals logged in this period. Meals and water the member logs in their portal show here, day by day.',
      kcal: 'kcal',
      dayLine: (day) => `${day.calories} kcal   P ${day.protein} · C ${day.carbs} · F ${day.fats}   ${day.waterMl} ml`,
      entryLine: (entry) => [entry.typeLabel || entry.type, entry.name, `${entry.calories} kcal`,
        entry.protein || entry.carbs || entry.fats ? `P ${entry.protein} · C ${entry.carbs} · F ${entry.fats}` : null].filter(Boolean).join(' · '),
    },
    // Messages shown after the actions of the page.
    messages: {
      planSaved: 'The plan was saved and the member was told.',
      scanSaved: 'The body scan was saved and the member was told.',
    },
    // Sentence under the title of the plan dialog.
    planDescription: 'Daily targets and notes. Saving tells the member.',
  },
};
