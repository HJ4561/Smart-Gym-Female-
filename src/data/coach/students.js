// Import the icons of the student rows.
import { MdMenuBook, MdEventAvailable, MdMailOutline } from 'react-icons/md';

// Texts, icons and options of the students page of the coach.
export const coachStudentsText = {
  // Header of the page.
  header: {
    title: 'Students',
    highlight: 'Students',
    description: 'Who is following your courses, how far they are, and your 1-on-1 clients. Open a name for their progress and insights.',
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading your students...',
  errorMessage: 'We could not load your students.',
  // Tabs with the number of rows of each tab.
  tabs: {
    label: 'Student views',
    courses: (count) => `In my courses (${count})`,
    clients: (count) => `1-on-1 clients (${count})`,
  },
  // Search box that looks into the name, the email and the course.
  search: { placeholder: 'Search name, email or course...', label: 'Search students' },
  // Filters of the courses tab: the course and the status of the enrolment; the first option of each stands for "all".
  filters: {
    course: { label: 'Course', all: 'All courses' },
    status: {
      label: 'Status',
      options: [
        { value: 'all', label: 'Any status' },
        { value: 'active', label: 'Active' },
        { value: 'completed', label: 'Completed' },
        { value: 'refunded', label: 'Refunded' },
      ],
    },
  },
  // Lines of a row.
  row: {
    listLabel: 'Students',
    course: (course, since) => [course, since ? `since ${since}` : ''].filter(Boolean).join(' · '),
    progress: (completed, total) => `Day ${completed} of ${total}`,
    progressLabel: (name) => `Progress of ${name}`,
    completed: 'Completed',
    // Icons of the rows.
    icons: { course: MdMenuBook, sessions: MdEventAvailable, email: MdMailOutline },
    // Accent colour of the left edge of an enrolment card by its state; "active" is the default.
    accents: { completed: 'border-emerald-500', active: 'border-gold', other: 'border-charcoal/25' },
    // Colour of the progress text and of the status pill by state.
    progressTones: { completed: 'text-emerald-700', active: 'text-gold-dark' },
    clientLine: (sessions, completed) => `${sessions} ${sessions === 1 ? 'session' : 'sessions'} · ${completed} completed`,
  },
  // Messages of the empty states, one per tab, one for a search without a match and one for filters without a match.
  empty: { courses: 'No students in your courses yet.', clients: 'No 1-on-1 clients yet.', search: 'Nobody matches your search.', filters: 'Nobody matches these filters.' },
  // Pagination of the list in the browser.
  pagination: { pageSize: 20, label: 'Student pages', showing: 'Showing', of: 'of', suffix: 'students' },
};
