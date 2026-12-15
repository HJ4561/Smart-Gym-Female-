// Import the icons of the video tiles.
import { MdVideoLibrary, MdLockOpen, MdShoppingCart, MdPayments, MdPlayArrow } from 'react-icons/md';

// Texts, icons and options of the machine videos page of the coach.
export const coachVideosText = {
  // Header of the page.
  header: {
    title: 'Machine Videos',
    highlight: 'Videos',
    description: 'Teach members how to use each machine. Basic videos are free; Advanced and Premium videos are included with some plans or bought by members. Payouts are arranged with the gym.',
    addLabel: '+ Add video',
  },
  // Messages of the loading, empty and error states.
  loadingLabel: 'Loading your videos...',
  emptyMessage: 'No videos yet. Add your first one.',
  emptyTabMessage: 'No videos in this level.',
  noMatchMessage: 'No videos match your search.',
  errorMessage: 'We could not load your videos.',
  // The four number tiles.
  tiles: {
    label: 'Video figures',
    currency: 'SAR',
    videos: { label: 'Videos', icon: MdVideoLibrary },
    free: { label: 'Free (basic)', icon: MdLockOpen },
    bought: { label: 'Bought by members', icon: MdShoppingCart },
    sales: { label: 'Video sales', icon: MdPayments },
  },
  // Tabs by level; "tier" is the level that a tab shows, an empty value shows every video.
  tabs: {
    label: 'Video levels',
    items: [
      { id: 'all', label: 'All', tier: '' },
      { id: 'basic', label: 'Basic', tier: 'basic' },
      { id: 'advanced', label: 'Advanced', tier: 'advanced' },
      { id: 'premium', label: 'Premium', tier: 'premium' },
    ],
  },
  // Approval states a video can be filtered by; the value is what the backend reads from the "status" parameter.
  filters: {
    approval: {
      label: 'Approval',
      options: [
        { value: 'all', label: 'Any approval state' },
        { value: 'approved', label: 'Live' },
        { value: 'pending', label: 'Waiting for approval' },
        { value: 'rejected', label: 'Not approved' },
      ],
    },
  },
  search: { label: 'Search videos', placeholder: 'Search title or machine...' },
  // Texts of a video card.
  card: {
    listLabel: 'Videos',
    editLabel: (title) => `Edit ${title}`,
    playIcon: MdPlayArrow,
    free: 'Free',
    currency: 'SAR',
    meta: (minutes, sold, price) => [minutes === null ? '' : `${minutes} min`, price, `${sold} sold`].filter(Boolean).join(' · '),
    machine: (name, code) => [name, code].filter(Boolean).join(' · '),
    badges: { hidden: 'Hidden', pending: 'Waiting for approval', rejected: 'Not approved', change: 'Change waiting' },
    noImage: 'No image',
  },
  // Texts of the add and edit panel.
  form: {
    addTitle: 'Add a machine video',
    addDescription: "Members see it on the machine's page in the Machine Guide.",
    editDescription: (machine, tier) => `${machine} · ${tier}`,
    fields: { machine: 'Machine', tier: 'Who can watch it', title: 'Title', url: 'Video link', minutes: 'Length (minutes)', price: 'Price to buy it (SAR)', description: 'What members learn (optional)' },
    tiers: {
      basic: { label: 'Basic', hint: 'Free for every member.' },
      advanced: { label: 'Advanced', hint: 'Included with some plans, or bought.' },
      premium: { label: 'Premium', hint: 'Top plans only, or bought.' },
    },
    tiersLabel: 'Who can watch it',
    tierLocked: 'Members bought this video, so its tier stays the same.',
    pendingBanner: 'A change is waiting for an admin. Members see the current version until then; saving again adds to it.',
    preview: { title: 'Preview', hint: 'what members see' },
    thumbnail: { title: 'Thumbnail', original: 'Original', own: 'Yours', none: 'No image', upload: 'Upload', uploading: 'Uploading...', hint: 'JPEG, PNG or WebP, up to 5 MB.', inputLabel: 'Upload a thumbnail' },
    limits: { description: 500 },
    saveLabel: 'Save',
    savingLabel: 'Saving...',
    cancelLabel: 'Cancel',
    hideLabel: 'Hide',
    showLabel: 'Show',
    deleteLabel: 'Delete',
    deleteQuestion: 'Delete this video? Members who bought it would lose access. Hide it instead if anyone bought it.',
    deleteConfirm: 'Delete video',
    errors: { machineRequired: 'Choose a machine.', descriptionLong: 'The description may have at most 500 characters.' },
  },
  // Texts of the machine picker.
  picker: {
    placeholder: 'Search machines...',
    searchLabel: 'Search machines',
    resultsLabel: 'Machines',
    videos: (count) => `${count} ${count === 1 ? 'video' : 'videos'}`,
    option: (name, code) => (code ? `${name} (${code})` : name),
    choose: 'Choose a machine.',
    none: 'No machines found.',
    failed: 'We could not load the machines.',
    loading: 'Loading the machines...',
    changeLabel: 'Change',
    maxResults: 10,
    delayMs: 300,
  },
  // Messages shown after actions.
  messages: { saved: 'Video saved.', added: 'Video saved and sent for approval.', thumbnail: 'Thumbnail updated.', deleted: 'Video deleted.', hidden: 'Video hidden.', visible: 'Video visible.' },
};
