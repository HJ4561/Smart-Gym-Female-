// Import the icons of the staff activity page.
import { MdSchedule, MdPerson, MdBolt, MdPlace } from 'react-icons/md';

// Texts, icons and options of the staff activity page of the admin console.
export const adminStaffActivityText = {
  header: {
    title: 'Staff activity',
    highlight: 'activity',
    description: 'Every change your team makes, newest first: approvals at the desk, check-ins, order updates, uploads and edits.',
  },
  search: { label: 'Search activity', placeholder: 'Search action, page or person…' },
  // Filters behind the "Filters" button.
  filters: {
    person: { label: 'Person', allLabel: 'All people' },
    role: {
      label: 'Role',
      options: [
        { value: '', label: 'All roles' },
        { value: 'admin', label: 'Admin' },
        { value: 'manager', label: 'Manager' },
        { value: 'receptionist', label: 'Receptionist' },
        { value: 'shop_manager', label: 'Shop manager' },
        { value: 'trainer', label: 'Coach' },
        { value: 'nutritionist', label: 'Nutritionist' },
      ],
    },
    area: { label: 'Area', allLabel: 'All areas' },
    day: { groupLabel: 'Day range', fromLabel: 'From', toLabel: 'To', orderError: 'The first day must not be after the last day.' },
  },
  // Column headings and icons of the log.
  columns: { when: 'When', who: 'Who', what: 'What', area: 'Area', icons: { when: MdSchedule, who: MdPerson, what: MdBolt, area: MdPlace } },
  // Pill tone of every request method.
  methodTones: { POST: 'success', PATCH: 'warning', PUT: 'warning', DELETE: 'danger' },
  listLabel: 'Staff activity',
  emptyMessage: 'No activity matches.',
  total: (count) => `${count} total`,
  pagination: { label: 'Staff activity pages' },
  loadingLabel: 'Loading staff activity',
  errorMessage: 'We could not load the staff activity right now.',
};
