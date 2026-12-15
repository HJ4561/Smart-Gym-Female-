// Import the icons used by the categories tab.
import { MdAdd, MdCategory, MdVisibility, MdVisibilityOff, MdDeleteOutline, MdEdit, MdUndo } from 'react-icons/md';

// Texts, icons and options of the categories tab.
export const adminShopCategoriesText = {
  // Messages of the loading and error states.
  loadingLabel: 'Loading the categories...',
  errorMessage: 'We could not load the categories right now.',
  // Toolbar above the list.
  toolbar: { title: 'Categories', icon: MdCategory, addLabel: 'Add category', addIcon: MdAdd },
  // List of categories.
  list: {
    label: 'Shop categories',
    columns: [{ label: 'Category' }, { label: 'Icon' }, { label: 'Description' }, { label: 'Products' }, { label: 'Order' }, { label: 'Status' }, { label: 'Actions', align: 'right' }],
    caption: 'Shop categories',
    emptyMessage: 'No categories yet.',
    editLabel: 'Edit',
    editIcon: MdEdit,
    hideLabel: 'Hide category',
    showLabel: 'Show category',
    hideIcon: MdVisibility,
    showIcon: MdVisibilityOff,
    withdrawLabel: 'Withdraw request',
    withdrawIcon: MdUndo,
    deleteLabel: 'Delete category',
    deleteIcon: MdDeleteOutline,
    deleteBlockedTitle: 'Move or delete its products first, or hide the category.',
    productsLabel: (count) => (count === 1 ? '1 product' : `${count} products`),
    noDescription: '--',
    noIcon: '--',
  },
  // Pills of a category.
  statuses: { visible: { label: 'Visible', tone: 'success' }, hidden: { label: 'Hidden', tone: 'muted' } },
  // Questions of the confirm steps.
  hideStep: { question: (category) => `Hiding ${category.name} also hides its ${category.productCount} products from the shop.`, confirm: 'Hide category' },
  deleteStep: { question: (category) => `Delete ${category.name}? Empty categories are removed for good.`, confirm: 'Delete' },
  // Form of a category.
  form: {
    addTitle: 'Add category',
    editTitle: 'Edit category',
    create: 'Add category',
    save: 'Save changes',
    fields: { name: 'Name', icon: 'Icon name', description: 'Description', displayOrder: 'Display order' },
    iconHint: 'Name of a Material icon, for example fitness_center',
    limits: { name: 60, icon: 40, description: 200 },
    errors: {
      nameRequired: 'Enter the category name.',
      nameLong: 'The name may have at most 60 characters.',
      iconLong: 'The icon name may have at most 40 characters.',
      descriptionLong: 'The description may have at most 200 characters.',
      orderInvalid: 'Enter the display order as a whole number from 0.',
    },
  },
  // Messages shown after actions.
  messages: {
    created: (category) => `${category.name} was added.`,
    sentForApproval: (category) => `${category.name} was sent to an admin. Members see it once it is approved.`,
    withdrawn: (category) => `The waiting request for ${category.name} was taken back.`,
    saved: (category) => `${category.name} was saved.`,
    hidden: (category) => `${category.name} and its products are hidden from the shop.`,
    shown: (category) => `${category.name} is visible in the shop again.`,
    deleted: (category) => `${category.name} was deleted.`,
  },
};
