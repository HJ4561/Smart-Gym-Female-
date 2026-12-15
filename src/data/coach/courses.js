// Import the icons of the course screens.
import { MdAccessTime, MdCalendarMonth, MdDeleteOutline, MdSend, MdPictureAsPdf, MdPlayCircle, MdViewList, MdCategory, MdEdit, MdEventRepeat, MdGroups, MdImage, MdInfoOutline, MdLayers, MdLock, MdPlayLesson, MdRateReview, MdStarRate } from 'react-icons/md';

// Texts, icons and options of the coach course pages: the list, the editor and the detail page.
export const coachCoursesText = {
  // Header of the list page.
  header: {
    title: 'My Courses',
    highlight: 'Courses',
    description: 'Write a programme day by day, then send it for review. The gym checks it and publishes it to members.',
    newLabel: '+ New course',
  },
  // Messages of the loading and error states of the list.
  loadingLabel: 'Loading your courses...',
  errorMessage: 'We could not load your courses.',
  // Tabs of the list; the statuses of every tab are defined in the course model.
  tabs: {
    label: 'Course views',
    labels: { all: 'All', drafts: 'Drafts', review: 'In review', live: 'Live', archived: 'Archived' },
  },
  // Search field of the list: its placeholder, its accessible name and the message shown when nothing matches.
  search: { placeholder: 'Search courses...', label: 'Search courses', empty: 'No courses match your search or filters.' },
  // Filters of the toolbar; the first option of each one stands for "all" and sends no filter.
  filters: {
    category: { label: 'Category', allLabel: 'All categories' },
    level: { label: 'Level' },
  },
  // Currency, word for a price of zero and the labels of a course card.
  currency: 'SAR',
  freeLabel: 'Free',
  card: {
    listLabel: 'Courses',
    coverFallbackIcon: MdPlayLesson,
    lessons: (count) => `${count} ${count === 1 ? 'lesson' : 'lessons'}`,
    enrolled: (count) => `${count} enrolled`,
    detailLabel: 'Details',
    editLabel: 'Edit',
    editLockedHint: 'This course cannot be edited right now',
    detailAria: (title) => `Details: ${title}`,
    editAria: (title) => `Edit: ${title}`,
    detailIcon: MdInfoOutline,
    editIcon: MdEdit,
    lockedIcon: MdLock,
    lessonsIcon: MdPlayLesson,
    enrolledIcon: MdGroups,
    categoryIcon: MdCategory,
    levelIcon: MdLayers,
  },
  // Labels and tones of the status pills; "changes" is the pill of a draft that carries a note from the gym.
  statuses: {
    draft: { label: 'Draft', tone: 'neutral' },
    pending: { label: 'In review', tone: 'warning' },
    published: { label: 'Live', tone: 'success' },
    archived: { label: 'Archived', tone: 'muted' },
    changes: { label: 'Changes requested', tone: 'danger' },
  },
  // Messages of the empty states.
  emptyAll: 'You have no courses yet. Create your first one.',
  emptyTab: 'No courses here.',
  // Label of a course that has no level; it is also the first option of the level select.
  allLevelsLabel: 'All levels',
  // Texts of the editor form.
  form: {
    addTitle: 'New course',
    editTitle: 'Edit course',
    intro: 'Saved as a draft. Send it for review when it is ready — the gym publishes it.',
    fields: {
      title: 'Title',
      subtitle: 'Subtitle',
      description: 'Description',
      category: 'Category',
      level: 'Level',
      durationWeeks: 'Duration (weeks)',
      daysPerWeek: 'Days per week',
      minutesPerSession: 'Minutes per session',
      price: 'Price (SAR)',
    },
    categoryPlaceholder: 'Choose a category',
    priceHint: 'Enter 0 for a free course.',
    create: 'Save as draft',
    save: 'Save changes',
    saving: 'Saving...',
    sendForReview: 'Send for review',
    sending: 'Sending...',
    sendHint: 'Add a description and at least one lesson to send it for review.',
    cancel: 'Cancel',
    errors: {
      titleRequired: 'Enter the title of the course.',
      descriptionRequired: 'Enter a description.',
      categoryRequired: 'Choose a category.',
    },
  },
  // Messages shown after actions.
  messages: {
    created: 'Course saved as a draft.',
    saved: 'Changes saved.',
    coverUpdated: 'Cover updated.',
    submitted: 'Sent for review. The gym will check it.',
    submitFailed: (sentence) => `The course was saved as a draft, but it could not be sent for review. ${sentence}`,
    deleted: 'Course deleted.',
  },
  // Texts of the detail page.
  detail: {
    backLabel: 'My Courses',
    notFound: 'We could not find this course.',
    loadingLabel: 'Loading the course...',
    errorMessage: 'We could not load this course.',
    noteTitle: 'Note from the gym',
    coverAlt: (title) => `Cover of ${title}`,
    coverFallbackIcon: MdImage,
    changeCoverLabel: 'Change cover',
    figures: {
      label: 'Course figures',
      enrolled: 'Enrolled',
      rating: 'Rating',
      reviews: 'Reviews',
      lessons: 'Lessons',
      // Icon and colour of every figure tile.
      icons: { enrolled: MdGroups, rating: MdStarRate, reviews: MdRateReview, lessons: MdPlayLesson },
      tones: { enrolled: 'bg-sky-50 text-sky-700', rating: 'bg-amber-50 text-amber-700', reviews: 'bg-violet-50 text-violet-700', lessons: 'bg-emerald-50 text-emerald-700' },
    },
    // Icons of the info chips of the hero.
    infoIcons: { category: MdCategory, level: MdLayers, weeks: MdCalendarMonth, daysPerWeek: MdEventRepeat, minutesPerSession: MdAccessTime },
    aboutIcon: MdInfoOutline,
    aboutTitle: 'About this course',
    noDescription: 'No description yet.',
    infoLabels: {
      weeks: (count) => `${count} ${count === 1 ? 'week' : 'weeks'}`,
      daysPerWeek: (count) => `${count} ${count === 1 ? 'day' : 'days'} a week`,
      minutesPerSession: (count) => `${count} min per session`,
    },
    lessons: {
      title: 'Lessons',
      empty: 'No lessons yet.',
      other: 'Other',
      week: (number) => `Week ${number}`,
      day: (number) => `Day ${number}`,
      minutes: (count) => `${count} min`,
      videoLabel: 'Video',
      pdfLabel: 'PDF',
      // Icons of the lesson list.
      icons: { title: MdViewList, time: MdAccessTime, video: MdPlayCircle, pdf: MdPictureAsPdf },
    },
  },
  // Actions of the detail page, shown by status.
  actions: {
    label: 'Course actions',
    edit: 'Edit',
    submit: 'Send for review',
    delete: 'Delete',
    icons: { status: MdInfoOutline, edit: MdEdit, submit: MdSend, delete: MdDeleteOutline },
    submitHint: 'Add a description and at least one lesson first.',
    submitStep: { question: 'Send this course to the gym for review?', confirm: 'Yes, send', back: 'Not yet' },
    deleteStep: { question: 'Delete this course? This cannot be undone.', confirm: 'Yes, delete', back: 'Keep it' },
    statusTexts: {
      pending: 'The gym is reviewing this course.',
      published: 'This course is live. Changes you make are sent to the gym for approval, and members keep the current version until then.',
      waiting: (fields) => `Waiting for approval: ${fields}.`,
      archived: 'This course is archived.',
    },
  },
};
