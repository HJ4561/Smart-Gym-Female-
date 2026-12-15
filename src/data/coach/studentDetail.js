// Import the icons of the number tiles.
import { MdLogin, MdFitnessCenter, MdMonitorWeight, MdSchedule, MdTaskAlt, MdEventBusy, MdEvent, MdCardMembership } from 'react-icons/md';
// Import the names of the seven days that the coach hours page already uses.
import { adminTrainerHoursText } from '../admin/trainerHours';

// Texts, icons and options of the page of one student of the coach.
export const coachStudentDetailText = {
  // Messages of the loading, error and not-found states.
  loadingLabel: 'Loading the student...',
  errorMessage: 'We could not load this student.',
  notFound: 'We could not find this student.',
  // Link back to the list and its accessible name.
  backLabel: 'All students',
  // Line under the name: the contact details and the day the member joined.
  memberSince: (day) => `member since ${day}`,
  // Tabs of the page.
  tabs: { label: 'Student views', overview: 'Overview', training: 'Training' },
  // The eight number tiles and their labels.
  tiles: {
    label: 'Student figures',
    visits: { label: 'Gym visits, 30 days', icon: MdLogin },
    workouts: { label: 'Workouts, 30 days', icon: MdFitnessCenter },
    lifted: { label: 'Kg lifted, 30 days', icon: MdMonitorWeight },
    lastVisit: { label: 'Last visit', icon: MdSchedule },
    completed: { label: 'Sessions completed', icon: MdTaskAlt },
    missed: { label: 'Missed sessions', icon: MdEventBusy },
    upcoming: { label: 'Upcoming sessions', icon: MdEvent },
    membership: { label: 'Membership', icon: MdCardMembership },
    noMembership: 'None',
    noVisit: '—',
  },
  // Line under the tiles: "active · until 19 May 2027 (175 days left)".
  membershipLine: {
    until: (day) => `until ${day}`,
    daysLeft: (count) => `(${count} ${count === 1 ? 'day' : 'days'} left)`,
  },
  // Card with the progress of the member in the courses of the coach.
  courses: {
    title: 'Course progress',
    lessons: (done, total) => `${done} of ${total} ${total === 1 ? 'lesson' : 'lessons'}`,
    progressLabel: (title) => `Progress in ${title}`,
    nextLesson: (week, day, title) => [week === null ? '' : `Week ${week}`, day === null ? '' : `Day ${day}`].filter(Boolean).join(' · ') + (title ? `${week === null && day === null ? '' : ' — '}${title}` : ''),
    untitled: 'Course',
  },
  // Card with the 1-on-1 sessions of the member.
  sessions: { title: '1-on-1 sessions', empty: 'No sessions with you yet.' },
  // Card with the personal records.
  records: {
    title: 'Personal records',
    empty: 'No personal records yet.',
    line: (weight, reps, oneRepMax) => `${weight} kg × ${reps} · 1RM ≈ ${oneRepMax} kg`,
  },
  // Card with the recent workouts.
  workouts: {
    title: 'Recent workouts',
    empty: 'No workouts yet.',
    line: (sets, weight, minutes) => `${sets} ${sets === 1 ? 'set' : 'sets'} · ${weight} kg · ${minutes} min`,
    untitled: 'Workout',
  },
  // Card with the classes of the coach in which the member is enrolled.
  classes: { title: 'Classes with you', empty: 'Not in any of your classes.' },
  // Names of the seven days, shared with the hours page; the week starts on Monday.
  days: adminTrainerHoursText.days,
};
