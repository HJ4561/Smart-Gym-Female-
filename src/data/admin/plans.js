// Import the icons used by the membership plans page.
import { MdAdd, MdViewCarousel, MdGroups, MdPayments, MdArchive, MdChecklist, MdAllInclusive, MdPerson, MdCheckCircle, MdEdit, MdVisibility, MdVisibilityOff, MdOpenInNew, MdQrCode2, MdDevices, MdClose, MdDelete, MdOndemandVideo } from 'react-icons/md';

// Texts, icons and options of the membership plans page.
export const adminPlansText = {
  // Header of the page.
  header: {
    title: 'Membership plans',
    highlight: 'plans',
    description: 'Plans and prices shown on the website and signup.',
    addLabel: 'Add plan',
    addIcon: MdAdd,
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the membership plans...',
  errorMessage: 'We could not load the membership plans right now.',
  // Four statistic tiles.
  stats: {
    label: 'Plan statistics',
    catalog: { label: 'Public catalog', icon: MdViewCarousel, unit: 'Tiers', captionSuffix: '% of all plans on the website' },
    signups: { label: 'Signups', icon: MdGroups, unit: 'Total', captionPrefix: 'Across', captionSuffix: 'plans' },
    entry: { label: 'Entry price', icon: MdPayments, currency: 'SAR', captionSuffix: 'cheapest visible plan' },
    hidden: { label: 'Hidden plans', icon: MdArchive, unit: 'Hidden', cleanCaption: 'Every plan is on the website', hiddenCaption: 'Not shown on the website' },
  },
  // Plan card.
  card: {
    onWebsite: 'On website',
    hidden: 'Hidden',
    codePrefix: 'code:',
    currency: 'SAR',
    perMonth: '/month',
    perYear: '/year',
    saveMonthsPrefix: 'Save',
    saveMonthsSuffix: 'months',
    featuresIcon: MdChecklist,
    featuresSuffix: 'features',
    unlimitedIcon: MdAllInclusive,
    noLimit: 'No session limit',
    limitSuffix: 'min per visit',
    signupsIcon: MdPerson,
    signupsSuffix: 'signups',
    featureIcon: MdCheckCircle,
    editLabel: 'Edit',
    editIcon: MdEdit,
    hideLabel: 'Hide',
    showLabel: 'Show',
    hideIcon: MdVisibilityOff,
    showIcon: MdVisibility,
    videoIcon: MdOndemandVideo,
  },
  // Edit form and create form inside a plan card.
  form: {
    codeLabel: 'Code (2 to 30 lower case letters, digits or hyphens)',
    displayNameLabel: 'Display name',
    descriptionLabel: 'Description (optional)',
    monthlyLabel: 'Monthly price (SAR)',
    yearlyLabel: 'Yearly price (SAR)',
    sessionLimitLabel: 'Session limit in minutes (optional)',
    featuresLabel: 'Features (one per line)',
    visibleLabel: 'Show on the website',
    saveLabel: 'Save plan',
    createLabel: 'Create plan',
    savingLabel: 'Saving',
    cancelLabel: 'Cancel',
    cancelIcon: MdClose,
    note: 'Price changes apply to new signups only.',
    newTitle: 'New plan',
    editTitle: 'Edit plan',
    deleteLabel: 'Delete',
    deleteIcon: MdDelete,
    deleteQuestion: 'Delete this plan for good? A plan that has signups cannot be deleted; hide it instead.',
    deleteConfirmLabel: 'Yes, delete',
    deleteKeepLabel: 'Keep plan',
  },
  // Choice of the machine guide videos that a plan includes; the value is what the backend stores in "video_access".
  videoAccess: {
    label: 'Machine guide videos included',
    defaultValue: 'basic',
    options: [
      { value: 'basic', label: 'Basic videos only', description: 'Advanced and Premium videos are bought one by one.' },
      { value: 'advanced', label: 'Basic + Advanced videos', description: 'Premium videos are bought one by one.' },
      { value: 'premium', label: 'All videos (Premium)', description: 'Every machine video is included.' },
    ],
  },
  // Card with the public address of the plans.
  webfront: {
    icon: MdDevices,
    title: 'Consumer webfront URL',
    visitLabel: 'Visit public page',
    visitIcon: MdOpenInNew,
    qrLabel: 'Front-desk display QR',
    qrHideLabel: 'Hide display QR',
    qrIcon: MdQrCode2,
    qrCaption: 'Scan to open the membership plans',
  },
  // Messages shown after actions.
  messages: {
    saved: (plan) => `${plan.name} was saved. The new prices apply to new signups.`,
    created: (plan) => `${plan.name} was created.`,
    deleted: (plan) => `${plan.name} was deleted.`,
    hidden: (plan) => `${plan.name} is hidden from the website and the signup.`,
    shown: (plan) => `${plan.name} is on the website again.`,
    unchanged: 'There was nothing to save.',
    lastVisible: 'At least one plan must stay on the website.',
    fixFields: 'Check the marked fields and try again.',
    error: 'The action could not be completed. Please try again.',
  },
};
