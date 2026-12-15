// Import the icons of the shared search and filter controls.
import { MdSearch, MdClose, MdFilterList, MdExpandMore, MdCheck } from 'react-icons/md';

// Texts and icons of the search field and the filter toolbar that every list of the project shares.
export const filterToolbarText = {
  // Icon of the search button and of the opened search field.
  searchIcon: MdSearch,
  // Icon and label of the button that clears the typed search.
  clearIcon: MdClose,
  clearSearchLabel: 'Clear search',
  // Hint that is shown inside the opened search field when the keyboard shortcut is enabled.
  searchShortcut: 'Ctrl K',
  // Button that shows or hides the filters.
  filtersIcon: MdFilterList,
  filtersLabel: 'Filters',
  // Label of the button inside the filter row that puts every filter back to its first option.
  resetLabel: 'Reset',
  // Arrow of a filter dropdown and the tick of its chosen option.
  arrowIcon: MdExpandMore,
  checkIcon: MdCheck,
};
