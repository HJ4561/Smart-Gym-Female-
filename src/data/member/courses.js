// Import the icons used by the course marketplace.
import { MdFlag, MdBolt, MdSchedule, MdSearchOff, MdArrowForward, MdCalendarMonth, MdTaskAlt, MdVideoLibrary } from 'react-icons/md';

// Texts, icons and options of the course marketplace page.
export const coursesText = {
  // Header of the page.
  header: {
    title: 'Trainer protocols & course marketplace',
    highlight: 'course marketplace',
    description: 'Training programs made by expert coaches.',
    countLabel: 'Available courses',
    countIcon: MdFlag,
    countUnit: 'Courses',
    membershipLabel: 'Membership',
    membershipIcon: MdBolt,
    noPlan: 'No active plan',
  },
  // Level chips; courses without a level match every chip.
  levels: [
    { id: 'all', label: 'All levels' },
    { id: 'beginner', label: 'Beginner' },
    { id: 'intermediate', label: 'Intermediate' },
    { id: 'advanced', label: 'Advanced' },
  ],
  levelLabel: 'Level',
  // Label of a course that has no level, and of the chip that shows every category.
  allLevelsLabel: 'All levels',
  allCategories: 'All categories',
  categoryLabel: 'Category',
  // Sort options.
  sortLabel: 'Sort by',
  // The options in "serverValues" are sent to the backend; the others are ordered in the browser.
  sortOptions: [
    { value: 'featured', label: 'Featured first' },
    { value: 'duration', label: 'Duration: short to long' },
    { value: 'price', label: 'Price: low to high' },
    { value: '-price', label: 'Price: high to low' },
    { value: 'rating', label: 'Top rated' },
    { value: 'newest', label: 'Newest' },
    { value: 'name', label: 'Name: A to Z' },
  ],
  serverSortValues: ['price', '-price', 'rating', 'newest'],
  defaultSort: 'featured',
  // Featured filter: every course, or the featured ones only.
  featuredLabel: 'Show',
  featuredOptions: [
    { value: 'all', label: 'All courses' },
    { value: 'featured', label: 'Featured only' },
  ],
  // Delay in milliseconds between the last key press in the search field and the request.
  searchDelayMs: 350,
  // Search field.
  searchPlaceholder: 'Search courses by name or category...',
  searchLabel: 'Search courses',
  searchShortcut: '⌘K',
  // Course card.
  // Page of one course (/member/courses/:courseId).
  detail: {
    pageTitle: 'Course',
    loadingLabel: 'Loading the course...',
    errorMessage: 'We could not load this course. Please try again.',
    notFound: 'This course is not available any more.',
    backLabel: 'All courses',
    newLabel: 'New',
    enrolledLine: (count) => `${count} ${count === 1 ? 'member' : 'members'} joined`,
    lessonsLine: (count) => `${count} ${count === 1 ? 'lesson' : 'lessons'}`,
    aboutTitle: 'About this course',
    syllabusTitle: 'Syllabus',
    lockedNote: 'Lesson videos open once you join',
    noLessons: 'The coach is still adding the lessons.',
    weekLabel: (week) => `Week ${week}`,
    dayLabel: (day) => `Day ${day}`,
    reviewsTitle: 'Reviews',
    noReviews: 'No reviews yet. Members who join can leave one.',
    memberLabel: 'Member',
    joinedLabel: 'You joined this course',
    progressLine: (percent) => `${percent}% done`,
    openPlayerLabel: 'Open in the player',
    joinNote: 'Join to unlock the lesson videos and track your progress in the player.',
    joinedNote: 'Your progress is saved as you finish each day in the player.',
    coachLabel: 'Your coach',
    coachLink: 'View coach',
    includedNote: 'Included in your membership',
  },
  card: {
    // Link from a card to the course page.
    detailsLabel: 'Details, syllabus & reviews',
    durationIcon: MdSchedule,
    ongoingLabel: 'Ongoing',
    featuredLabel: 'Featured',
    includedPrefix: 'Included in',
    freeLabel: 'Free',
    payPrefix: 'Pay',
    currency: 'SAR',
    enrollLabel: 'Enroll',
    enrollingLabel: 'Enrolling...',
    continueLabel: 'Continue',
    enrollError: 'We could not enroll you. Please try again.',
    progressSuffix: '% done',
    progressLabel: 'Course progress',
    completedLabel: 'Completed',
    weekSuffix: 'week',
    weeksSuffix: 'weeks',
    perWeekSuffix: 'x/week',
    minutesSuffix: 'min',
  },
  // Empty state when no course matches the filters.
  empty: {
    icon: MdSearchOff,
    title: 'No courses match',
    description: 'Try changing your filters or selecting a different discipline.',
    resetLabel: 'Reset all filters',
    resetIcon: MdArrowForward,
  },
  // Three feature cards at the bottom.
  highlights: [
    {
      icon: MdCalendarMonth,
      title: 'Structured weekly plans',
      text: 'Every course is planned week by week, so you always know which lesson comes next and how long it takes.',
    },
    {
      icon: MdTaskAlt,
      title: 'Progress saved to your account',
      text: 'Each finished lesson is stored with your membership, so you can continue from any device exactly where you stopped.',
    },
    {
      icon: MdVideoLibrary,
      title: 'Lesson PDFs and videos from your coach',
      text: 'Coaches attach videos and printable guides to their lessons, ready to open whenever you train.',
    },
  ],
  // Messages of the loading and error states.
  loadingLabel: 'Loading the course marketplace...',
  errorMessage: 'We could not load the courses right now.',
};
