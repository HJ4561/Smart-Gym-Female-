// Import the icons used by the website lists page.
import { MdAdd, MdArrowUpward, MdArrowDownward, MdEdit, MdDelete, MdVisibility, MdVisibilityOff, MdOpenInNew, MdLink } from 'react-icons/md';

// Texts, icons and options of the website lists page.
export const adminWebsiteListsText = {
  // Header of the page.
  header: {
    title: 'Website lists',
    highlight: 'lists',
    description: 'Manage the facilities and articles shown on the website.',
  },
  // Messages of the loading, error and empty states.
  loadingLabel: 'Loading the website lists...',
  errorMessage: 'We could not load the website lists right now.',
  emptyCollections: 'The website has no editable list yet.',
  itemsLoadingLabel: 'Loading the items...',
  itemsErrorMessage: 'We could not load the items right now.',
  tabsLabel: 'Website list',
  addLabel: 'Add item',
  addIcon: MdAdd,
  search: { label: 'Search the list', placeholder: (label) => `Search ${label}...` },
  // Status filter; "published" means shown on the website and "draft" means hidden.
  statuses: [
    { value: 'all', label: 'All status' },
    { value: 'published', label: 'Published' },
    { value: 'draft', label: 'Drafts' },
  ],
  statusControl: { name: 'Status', label: 'Filter by status' },
  // Category filter of lists whose items are grouped by category.
  categories: { name: 'Category', label: 'Filter by category', allLabel: 'All categories', allOf: (label) => `Any ${label.toLowerCase()}` },
  publishedLabel: 'Published',
  draftsLabel: 'Drafts',
  // Table of items.
  table: {
    columns: { order: 'Order', image: 'Image', title: 'Title & abstract', visible: 'On website', actions: 'Actions' },
    untitled: 'Untitled item',
    moveUpLabel: 'Move up',
    moveDownLabel: 'Move down',
    moveUpIcon: MdArrowUpward,
    moveDownIcon: MdArrowDownward,
    orderHint: 'Clear the filters to change the order.',
    visibleLabel: 'Visible',
    hiddenLabel: 'Hidden',
    visibleIcon: MdVisibility,
    hiddenIcon: MdVisibilityOff,
    toggleVisibleLabel: 'Hide from the website',
    toggleHiddenLabel: 'Show on the website',
    editLabel: 'Edit',
    editIcon: MdEdit,
    deleteLabel: 'Delete',
    deleteIcon: MdDelete,
    confirmQuestion: 'Delete this item?',
    confirmYes: 'Delete',
    confirmNo: 'Keep',
    emptyMessage: 'No item matches your search.',
    emptyList: 'This list has no item yet.',
  },
  // Form that adds or edits an item.
  form: {
    addTitle: 'Add item',
    editTitle: 'Edit item',
    create: 'Create item',
    save: 'Save',
    slugLabel: 'Web address',
    slugHint: 'Optional. Letters, numbers and dashes only.',
    choosePlaceholder: 'Choose...',
    visibleLabel: 'Show on the website',
    // Line under the title of an edited item: when it was last changed and by whom (the author is left out when unknown).
    lastChanged: (when, who) => `Last changed ${when}${who ? ` by ${who}` : ''}`,
    lengthHint: (length, max) => `${length} of ${max}`,
    longFieldNames: ['body', 'content', 'description', 'text'],
    longFieldMinLength: 200,
    errors: {
      required: 'This field is required.',
      tooLong: (max) => `Use at most ${max} characters.`,
      slug: 'Use letters, numbers and dashes.',
    },
    photo: {
      label: 'Choose photo',
      hint: 'JPEG, PNG or WebP, up to 5 MB.',
      alt: 'Photo of the item',
      resetLabel: 'Use original photo',
      resetQuestion: 'The uploaded photo is removed and the original comes back.',
      resetConfirmLabel: 'Yes, use original',
    },
  },
  // Line below the list with a link to the public page of the open list.
  banner: {
    icon: MdLink,
    openIcon: MdOpenInNew,
    text: 'The public page of this list.',
    buttonLabel: 'Open public page',
  },
  // Messages shown after actions.
  messages: {
    shown: (title) => `${title} is visible on the website again.`,
    hidden: (title) => `${title} is hidden from the website.`,
    moved: (title, position) => `${title} moved to position ${position}.`,
    deleted: (title) => `${title} was deleted.`,
    created: (title) => `${title} was added.`,
    saved: (title) => `${title} was saved.`,
    photoReset: (title) => `${title} uses the original photo again.`,
    error: 'The action could not be completed. Please try again.',
  },
};
