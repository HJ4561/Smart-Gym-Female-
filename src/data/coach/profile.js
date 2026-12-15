// Import the icons of the profile card.
import { MdBadge, MdVerified } from 'react-icons/md';

// Texts, icons and options of the Profile & Security page of the coach.
export const coachProfileText = {
  // Header of the page.
  header: {
    title: 'Profile & Security',
    highlight: 'Security',
    description: 'The profile members see and the sign-in security of your account.',
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading your profile...',
  errorMessage: 'We could not load your profile right now.',
  // The public profile card.
  card: {
    eyebrow: 'Public profile',
    title: 'What members see',
    icon: MdBadge,
    verifiedLabel: 'Verified by the gym',
    verifiedIcon: MdVerified,
    ratingLabel: 'Rating',
    reviewsSuffix: 'reviews',
    saveLabel: 'Save profile',
    savingLabel: 'Saving...',
  },
  // Labels, hints and limits of the fields.
  fields: {
    firstName: 'First name',
    lastName: 'Last name',
    phone: 'Phone',
    yearsExperience: 'Years of experience',
    title: 'Title',
    credentials: 'Credentials',
    specialties: 'Specialties (comma separated)',
    specialtiesHint: 'Up to 8 specialties, each up to 40 characters.',
    bio: 'About you',
  },
  limits: {
    maxSpecialties: 8,
    maxSpecialtyLength: 40,
    maxYears: 60,
    name: 60,
    phone: 20,
    title: 80,
    specialtiesField: 400,
    bio: 1000,
  },
  // The photo field.
  photo: {
    label: 'Photo',
    changeLabel: 'Change photo',
    uploadedLabel: 'Uploaded',
    hint: 'JPEG, PNG or WebP, up to 4 MB.',
    uploadingLabel: 'Uploading...',
    alt: 'Your profile photo',
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    maxBytes: 4 * 1024 * 1024,
  },
  // Notice shown while changes of the profile wait for the approval of an admin.
  pending: {
    title: 'Waiting for approval',
    description: (fields) => `An admin is reviewing your changes to ${fields}. Members see your current profile until then.`,
    fieldLabels: {
      first_name: 'first name',
      last_name: 'last name',
      title: 'title',
      credentials: 'credentials',
      bio: 'bio',
      specialties: 'specialties',
      years_experience: 'years of experience',
      photo: 'photo',
    },
  },
  // Messages shown after actions.
  messages: {
    saved: 'Profile saved.',
    photoSaved: 'Photo updated.',
  },
  // Messages of the checks that run before a request is sent.
  errors: {
    photoType: 'Use JPEG, PNG or WebP.',
    photoSize: 'The photo is larger than 4 MB.',
    specialtiesMany: 'Add at most 8 specialties.',
    specialtyLong: 'Each specialty may have at most 40 characters.',
    titleRequired: 'Enter your title.',
    yearsInvalid: 'Enter a whole number of years from 0 to 60.',
  },
};
