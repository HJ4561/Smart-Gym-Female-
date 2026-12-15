// Import the icons used by the promo codes tab.
import { MdAdd, MdLocalOffer, MdDeleteOutline, MdEdit, MdToggleOn, MdToggleOff, MdUndo } from 'react-icons/md';

// Texts, icons and options of the promo codes tab.
export const adminShopPromosText = {
  // Messages of the loading and error states.
  loadingLabel: 'Loading the promo codes...',
  errorMessage: 'We could not load the promo codes right now.',
  // Toolbar above the list.
  toolbar: { search: { label: 'Search promo codes', placeholder: 'Search code or description...' }, title: 'Promo codes', icon: MdLocalOffer, addLabel: 'Add promo code', addIcon: MdAdd },
  // List of promo codes.
  list: {
    label: 'Promo codes',
    columns: [{ label: 'Code' }, { label: 'Discount' }, { label: 'Uses' }, { label: 'Validity' }, { label: 'Status' }, { label: 'Actions', align: 'right' }],
    caption: 'Promo codes',
    emptyMessage: 'No promo codes yet.',
    noMatchMessage: 'No promo codes match your search.',
    editLabel: 'Edit',
    editIcon: MdEdit,
    switchOffLabel: 'Switch off',
    switchOnLabel: 'Switch on',
    switchOffIcon: MdToggleOn,
    switchOnIcon: MdToggleOff,
    withdrawLabel: 'Withdraw request',
    withdrawIcon: MdUndo,
    deleteLabel: 'Delete promo code',
    deleteIcon: MdDeleteOutline,
    discount: (percent) => `${percent}%`,
    uses: (used, max) => `${used} of ${max === null ? 'unlimited' : max}`,
    noExpiry: 'No expiry',
    validity: { range: (from, until) => `${from} - ${until}`, from: (from) => `From ${from}`, until: (until) => `Until ${until}` },
    noDescription: '--',
  },
  // Pills of a promo code, selected by its state.
  states: { active: { label: 'Active', tone: 'success' }, off: { label: 'Switched off', tone: 'muted' }, ended: { label: 'Expired or used up', tone: 'warning' } },
  // Question of the delete step and the button that switches the code off instead.
  deleteStep: { question: (promo) => `Delete ${promo.code}? Codes that were never used are removed for good.`, confirm: 'Delete', switchOffInstead: 'Switch off instead' },
  // Form of a promo code.
  form: {
    addTitle: 'Add promo code',
    editTitle: 'Edit promo code',
    create: 'Add promo code',
    save: 'Save changes',
    fields: { code: 'Code', description: 'Description', percent: 'Discount (%)', maxUses: 'Maximum uses', validFrom: 'Valid from', validUntil: 'Valid until', active: 'Active' },
    maxUsesHint: 'Leave empty for unlimited uses.',
    limits: { codeMin: 3, codeMax: 20, description: 100, maxPercent: 100 },
    errors: {
      codeInvalid: 'Use 3 to 20 letters, digits or hyphens, without spaces.',
      descriptionLong: 'The description may have at most 100 characters.',
      percentInvalid: 'Enter the discount as a number with at most two decimals.',
      percentRange: 'The discount must be above 0 and at most 100.',
      maxUsesInvalid: 'Enter the maximum uses as a whole number of at least 1.',
      dateInvalid: 'Enter a valid date.',
      untilBeforeFrom: 'The end date may not be before the start date.',
    },
  },
  // Messages shown after actions.
  messages: {
    created: (promo) => `${promo.code} was added.`,
    sentForApproval: (promo) => `${promo.code} was sent to an admin. It works at checkout once it is approved.`,
    withdrawn: (promo) => `The waiting request for ${promo.code} was taken back.`,
    saved: (promo) => `${promo.code} was saved.`,
    switchedOn: (promo) => `${promo.code} is switched on.`,
    switchedOff: (promo) => `${promo.code} is switched off.`,
    deleted: (promo) => `${promo.code} was deleted.`,
  },
  // Short month names used to write a calendar date without any time zone shift.
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};
