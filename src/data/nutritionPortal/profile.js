// Import the icons of the profile page.
import { MdPersonOutline } from 'react-icons/md';

// Texts, limits and options of the profile page of the nutritionist.
export const nutritionProfileText = {
  // Header of the page.
  header: {
    title: 'Profile & Security',
    highlight: 'Security',
    description: 'What members read when they choose a nutritionist. Changes go live once an admin approves them.',
    icon: MdPersonOutline,
  },
  loadingLabel: 'Loading your profile...',
  errorMessage: 'We could not load your profile right now.',
  // The form of the public profile.
  form: {
    title: 'Public profile',
    accepting: 'Taking new clients (changes straight away)',
    photoHint: 'JPEG, PNG or WebP, up to 5 MB. A new photo goes live once an admin approves it.',
    fields: { title: 'Title', credentials: 'Credentials', years: 'Years of experience', fee: 'Consultation fee (SAR)', specialties: 'Specialties (comma-separated)', bio: 'About you' },
    placeholders: { credentials: 'RD, CSSD' },
    submit: 'Send for approval',
    saving: 'Sending...',
    liveNow: (profile) => `Live now: ${[profile.title || 'Nutritionist', profile.hourlyRate === null ? null : `SAR ${Number(profile.hourlyRate).toFixed(2)}`].filter(Boolean).join(' · ')}`,
    waiting: 'A change is waiting for an admin. Members still see the live profile.',
    nothingChanged: 'Change something first, then send it for approval.',
    sent: 'Sent to an admin for approval. Members keep seeing the current version until then.',
    acceptingOn: 'You are taking new clients.',
    acceptingOff: 'You are not taking new clients.',
    limits: { title: 100, credentials: 200, bio: 2000, maxYears: 60, maxRate: 10000, specialties: 12, specialtyLength: 40 },
    errors: {
      titleLong: 'The title may have at most 100 characters.',
      credentialsLong: 'The credentials may have at most 200 characters.',
      bioLong: 'The text about you may have at most 2000 characters.',
      yearsInvalid: 'Enter a whole number of years from 0 to 60.',
      feeInvalid: 'Enter a fee from 0 to 10000 with at most two decimals.',
      specialtiesMany: 'Add at most 12 specialties.',
      specialtiesLong: 'Each specialty may have at most 40 characters.',
    },
  },
};
