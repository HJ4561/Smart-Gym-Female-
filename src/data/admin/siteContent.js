// Import the icons used by the site content page.
import { MdOpenInNew, MdTranslate, MdPhotoLibrary, MdFilterList, MdSave, MdUndo, MdContentCopy, MdUploadFile } from 'react-icons/md';

// Texts, icons and options of the site content page.
export const adminSiteContentText = {
  // Header of the page.
  header: {
    title: 'Site content',
    highlight: 'content',
    description: 'Edit the text and images shown on your website.',
    previewLabel: 'Preview live website',
    previewIcon: MdOpenInNew,
  },
  // Messages of the loading, error and empty states of the group list.
  loadingLabel: 'Loading the site content...',
  errorMessage: 'We could not load the site content right now.',
  emptyPages: 'The website has no content group yet.',
  // Messages of the loading and error states of the entries.
  entriesLoadingLabel: 'Loading the entries...',
  entriesErrorMessage: 'We could not load the entries right now.',
  // Group list.
  groups: {
    title: 'Content groups',
    filterPlaceholder: 'Filter sections...',
    filterLabel: 'Filter content groups',
    filterIcon: MdFilterList,
    selectLabel: 'Content group',
    editedSuffix: 'edited',
    empty: 'No group matches.',
  },
  // The two kinds of content.
  tabs: [
    { id: 'text', label: 'Texts', icon: MdTranslate, scopeNoun: 'text strings' },
    { id: 'image', label: 'Images', icon: MdPhotoLibrary, scopeNoun: 'images' },
  ],
  tabsLabel: 'Kind of content',
  // Search, filters and the save-all button.
  toolbar: {
    searchLabel: 'Search content',
    searchPlaceholder: { text: 'Search text or key...', image: 'Search image key or label...' },
    allPagesLabel: 'All pages',
    editedOnlyLabel: 'Edited only',
    scopeLabel: 'Current scope',
    saveAllLabel: 'Save all',
    saveAllIcon: MdSave,
  },
  // One text string or image.
  entry: {
    copyLabel: 'Copy key',
    copyIcon: MdContentCopy,
    resetLabel: 'Reset to original',
    resetIcon: MdUndo,
    saveLabel: 'Save',
    customizedLabel: 'Customized',
    unsavedLabel: 'Unsaved change',
    originalPrefix: 'Original:',
    lastChanged: (moment, email) => (email ? `Last changed ${moment} by ${email}` : `Last changed ${moment}`),
    valueLabel: 'Text of',
    imageLabel: 'Image of',
    altLabel: 'Image description',
    altMaxLength: 200,
    replaceLabel: 'Replace image',
    replaceIcon: MdUploadFile,
    newImageNote: 'New image chosen. Press Save to upload it.',
    maxSingleLine: 70,
    resetTextQuestion: 'This puts the original text back.',
    resetImageQuestion: 'The uploaded image is removed and the original comes back.',
    resetConfirmLabel: 'Yes, reset',
  },
  // Message when the list is empty.
  empty: { text: 'No text matches this scope.', image: 'No image matches this scope.' },
  paginationLabel: 'Content pages',
  summary: { showing: 'Showing', to: 'to', of: 'of' },
  pageSize: 20,
  // Messages shown after actions.
  messages: {
    saved: (key) => `${key} was saved.`,
    savedMany: (count) => `${count} ${count === 1 ? 'change was' : 'changes were'} saved.`,
    saveAllStopped: (saved, key, sentence) => `${saved} saved. ${key}: ${sentence}`,
    nothingToSave: 'There is no unsaved change.',
    reset: (key) => `${key} is back to the original.`,
    imageSaved: (key) => `The image ${key} was saved.`,
    copied: (key) => `The key ${key} was copied.`,
    copyFailed: 'The key could not be copied. Select it and copy it by hand.',
    error: 'The action could not be completed. Please try again.',
  },
};
