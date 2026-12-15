// Import the icons used by the facilities page.
import { MdApartment, MdPublic, MdBookmarkAdded, MdGroupWork, MdPayments, MdCheckCircle, MdImage, MdAdd, MdEdit } from 'react-icons/md';

// Texts, icons and options of the facilities page.
export const adminFacilitiesText = {
  // Header of the page.
  header: {
    title: 'SmartGym Facilities',
    highlight: 'Facilities',
    description: 'Set the add-on price, capacity and status of each facility.',
    addLabel: 'Add facility',
    addIcon: MdAdd,
  },
  // Name of the collection of the website that holds the details and the photo of every facility.
  collection: 'facilities',
  // Titles of the dialog that adds or edits the details of a facility.
  editorTitles: { add: 'Add facility', edit: 'Edit facility' },
  // Search and filters of the board; the first option of every filter stands for "all".
  toolbar: {
    search: { placeholder: 'Search facilities...', label: 'Search facilities' },
    category: { name: 'Category', all: 'All categories' },
    status: { name: 'Live status', all: 'All statuses' },
    listing: {
      name: 'Show',
      options: [
        { value: '', label: 'All facilities' },
        { value: 'visible', label: 'On website' },
        { value: 'hidden', label: 'Hidden' },
        { value: 'bookable', label: 'Bookable add-ons' },
        { value: 'not_bookable', label: 'Not bookable' },
      ],
    },
    // Count of the shown cards out of every facility of the gym.
    count: (shown, total) => `${shown} of ${total} facilities`,
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the facilities...',
  errorMessage: 'We could not load the facilities right now.',
  emptyMessage: 'There are no facilities yet.',
  noMatchMessage: 'No facility matches your search.',
  // Five statistic tiles.
  stats: {
    label: 'Facility statistics',
    total: { label: 'Facilities', icon: MdApartment, caption: 'In the public directory' },
    website: { label: 'On the website', icon: MdPublic, captionSuffix: 'of all facilities' },
    bookable: { label: 'Bookable add-ons', icon: MdBookmarkAdded, caption: 'Members can book them' },
    members: { label: 'Members with add-ons', icon: MdGroupWork, caption: 'Currently subscribed' },
    revenue: { label: 'Add-on revenue (30 days)', icon: MdPayments, currency: 'SAR' },
  },
  // Live status choices; "id" is the tone that the backend stores and "dot" is the colour of the small indicator.
  statuses: [
    { id: 'ok', label: 'Open', dot: 'bg-emerald-500' },
    { id: 'busy', label: 'Busy', dot: 'bg-amber-500' },
    { id: 'closed', label: 'Closed', dot: 'bg-charcoal/40' },
  ],
  // Pills, labels and limits of a facility card.
  card: {
    onWebsiteLabel: 'On website',
    onWebsiteIcon: MdCheckCircle,
    hiddenLabel: 'Hidden',
    bookableLabel: 'Bookable add-on',
    notBookableLabel: 'Not bookable',
    membersSuffix: 'members',
    statusLabel: 'Live status',
    priceLabel: 'Add-on price (SAR/mo)',
    priceCurrency: 'SAR',
    capacityLabel: 'Capacity (people)',
    capacityUnit: 'Max',
    bookableField: 'Bookable',
    websiteField: 'On website',
    imageFallbackIcon: MdImage,
    saveLabel: 'Save',
    savingLabel: 'Saving',
    editLabel: 'Edit details & photo',
    editIcon: MdEdit,
    openingLabel: 'Opening...',
    maxPrice: 100000,
  },
  // Messages of the checks that run before a request is sent.
  errors: {
    priceInvalid: 'Enter a price from 0 to 100,000 with at most two decimals.',
    capacityInvalid: 'Enter a whole number, 0 or more.',
    bookablePrice: 'Set a price above 0 before making it bookable.',
  },
  // Messages shown after actions.
  messages: {
    saved: (facility) => `${facility.name} was saved.`,
    created: (name) => `${name} was added.`,
    detailsSaved: (name) => `${name} was saved.`,
    photoReset: (name) => `${name} uses the original photo again.`,
    editorUnavailable: 'The facility details could not be opened right now. Please try again.',
  },
};
