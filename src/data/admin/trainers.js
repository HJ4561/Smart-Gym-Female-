// Import the icons used by the trainers page.
import { MdSports, MdVerifiedUser, MdEventAvailable, MdVisibilityOff, MdStarRate, MdTune, MdAdd, MdVisibility, MdPlayCircleOutline, MdVerified, MdStar } from 'react-icons/md';
// Import the admin route constants.
import { ADMIN_ROUTES } from '../../constants/routes';

// Texts, icons and options of the trainers page; the texts of the courses tab are in the course texts file.
export const adminTrainersText = {
  // Header of the page.
  header: {
    title: 'Trainers & Courses',
    highlight: 'Courses',
    description: 'Trainers members can book and the programs they can buy.',
    hoursLabel: 'Weekly hours · 1:1 prices',
    hoursIcon: MdTune,
    hoursTo: ADMIN_ROUTES.TRAINER_HOURS,
  },
  // Messages of the loading and error states of the statistics.
  loadingLabel: 'Loading the trainers...',
  errorMessage: 'We could not load the trainers right now.',
  // Messages of the loading and error states of the list.
  listLoadingLabel: 'Loading the trainers...',
  listErrorMessage: 'We could not load the trainer list right now.',
  // Five statistic tiles.
  stats: {
    label: 'Trainer statistics',
    trainers: { label: 'Trainers', icon: MdSports },
    verified: { label: 'Verified', icon: MdVerifiedUser },
    taking: { label: 'Taking clients', icon: MdEventAvailable },
    hidden: { label: 'Hidden', icon: MdVisibilityOff },
    rating: { label: 'Average rating', icon: MdStarRate, empty: '—' },
  },
  // Tabs of the page.
  tabs: {
    label: 'Trainers and courses',
    items: [
      { id: 'trainers', label: 'Trainers' },
      { id: 'courses', label: 'Courses', icon: MdPlayCircleOutline, MdVerified, MdStar },
    ],
  },
  // Filter chips; "status" is the value that is sent to the backend.
  filters: [
    { id: 'all', label: 'All', status: '' },
    { id: 'verified', label: 'Verified', status: 'verified' },
    { id: 'unverified', label: 'Unverified', status: 'unverified' },
    { id: 'hidden', label: 'Hidden', status: 'hidden' },
  ],
  filtersLabel: 'Filter trainers',
  filterName: 'Status',
  search: { placeholder: 'Search name, email, title...', label: 'Search trainers' },
  add: { label: 'Add trainer', icon: MdAdd },
  // Card grid of trainers.
  table: {
    caption: 'Trainers',
    rateLabel: '1:1 rate',
    coursesLabel: 'Courses',
    upcomingLabel: 'Upcoming',
    unknownValue: '—',
    verifiedIcon: MdVerified,
    ratingIcon: MdStar,
    reviewsLabel: (count) => `${count} ${count === 1 ? 'review' : 'reviews'}`,
    noReviews: 'No reviews yet',
    rateSuffix: '/ hr',
    editLabel: 'Edit',
    verifyLabel: 'Verify',
    unverifyLabel: 'Unverify',
    hideLabel: 'Hide trainer',
    showLabel: 'Show trainer',
    portalLabel: 'Coach portal access',
    portalResetLabel: 'Reset coach portal sign-in',
    lastSignIn: (date) => `Last sign-in ${date}`,
    hideIcon: MdVisibility,
    showIcon: MdVisibilityOff,
    currency: 'SAR',
    maxSpecialties: 3,
    emptyMessage: 'No trainers match your search.',
    pageSize: 6,
    paginationLabel: 'Trainer pages',
    summaryShowing: 'Showing',
    summaryOf: 'of',
    summarySuffix: 'trainers',
  },
  // Labels and tones of the status pills.
  statuses: {
    hidden: { label: 'Hidden', tone: 'muted' },
    verified: { label: 'Verified', tone: 'success' },
    unverified: { label: 'Unverified', tone: 'warning' },
    taking: { label: 'Taking clients', tone: 'success' },
    notTaking: { label: 'Not taking clients', tone: 'warning' },
    portalOpen: { label: 'Coach portal: Open', tone: 'success' },
    portalNotSet: { label: 'Coach portal: Not set', tone: 'neutral' },
  },
  // Dialog that opens or resets the coach portal sign-in of a trainer.
  portal: {
    title: (trainer) => `Coach portal access — ${trainer.fullName}`,
    note: 'Leave the password empty to send a new sign-in email.',
    passwordLabel: 'Password (optional)',
    send: 'Send access',
    cancel: 'Cancel',
    maxPasswordLength: 128,
  },
  // Question before a trainer is hidden from the public website.
  hideStep: {
    question: (trainer) => `Hide ${trainer.fullName} from the public website? Members can no longer book this trainer.`,
    confirm: 'Hide trainer',
  },
  // Texts of the add and edit form.
  form: {
    addTitle: 'Add a trainer',
    editTitle: 'Edit trainer',
    create: 'Add trainer',
    save: 'Save changes',
    photoHint: 'JPEG, PNG or WebP, up to 5 MB. The photo is uploaded after the trainer is saved.',
    photoAlt: 'Preview of the chosen trainer photo',
    emailReadOnlyHint: 'The email of an existing trainer cannot be changed here.',
    specialtiesHint: 'Separate the specialties with commas, up to 8.',
    fields: {
      firstName: 'First name',
      lastName: 'Last name',
      email: 'Email',
      phone: 'Phone',
      title: 'Title',
      hourlyRate: 'Hourly rate (SAR)',
      yearsExperience: 'Years of experience',
      specialties: 'Specialties',
      bio: 'Bio',
      photo: 'Photo',
      verified: 'Verified trainer',
      accepting: 'Taking new clients',
    },
    limits: { name: 60, phone: 20, title: 80, maxRate: 10000, maxYears: 60, specialties: 8, specialtyLength: 40, bio: 1000 },
    errors: {
      firstNameRequired: 'Enter the first name.',
      firstNameLong: 'The first name may have at most 60 characters.',
      lastNameRequired: 'Enter the last name.',
      lastNameLong: 'The last name may have at most 60 characters.',
      emailRequired: 'Enter the email address.',
      emailInvalid: 'Enter a valid email address.',
      phoneLong: 'The phone number may have at most 20 characters.',
      titleLong: 'The title may have at most 80 characters.',
      rateInvalid: 'Enter a rate from 0 to 10000 with at most two decimals.',
      yearsInvalid: 'Enter a whole number of years from 0 to 60.',
      specialtiesMany: 'Enter at most 8 specialties.',
      specialtiesLong: 'Each specialty may have at most 40 characters.',
      bioLong: 'The bio may have at most 1000 characters.',
    },
  },
  // Messages shown after actions.
  messages: {
    created: (trainer) => `${trainer.fullName} was added as a trainer.`,
    saved: (trainer) => `${trainer.fullName} was saved.`,
    photoFailed: (sentence) => `The trainer was saved, but the photo could not be uploaded. ${sentence}`,
    hidden: (trainer) => `${trainer.fullName} is hidden from the public website.`,
    shown: (trainer) => `${trainer.fullName} is visible on the public website again.`,
    verified: (trainer) => `${trainer.fullName} is now verified.`,
    unverified: (trainer) => `${trainer.fullName} is no longer verified.`,
    portalSent: 'The coach portal sign-in details were sent.',
  },
};
