import { MdMoreVert } from 'react-icons/md';

// Texts shared by the admin forms, confirm steps and photo checks of the shop screens.
export const adminSharedText = {
  // Labels of the buttons of a form and of a confirm step.
  actions: { save: 'Save', saving: 'Saving...', cancel: 'Cancel', confirm: 'Confirm', working: 'Working...', retry: 'Try again' },
  // Rules and messages of the photo check.
  photo: {
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    maxBytes: 5 * 1024 * 1024,
    invalidType: 'Choose a JPEG, PNG or WebP photo.',
    tooLarge: 'The photo may be at most 5 MB.',
  },
  // Texts of the three-dot menu that holds the actions of a table row.
  rowMenu: { icon: MdMoreVert, label: (name) => `Actions for ${name}` },
  // Text shown for a request that failed for an unknown reason.
  fallbackError: 'The request could not be completed.',
};
