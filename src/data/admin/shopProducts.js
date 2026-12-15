// Import the icons used by the shop products page.
import { MdSell, MdWarningAmber, MdInventory2, MdVisibilityOff, MdVisibility, MdShoppingBag, MdPayments, MdReceiptLong, MdAdd, MdCategory, MdLocalOffer, MdImage, MdDeleteOutline, MdEdit, MdHourglassTop, MdInventory, MdUndo } from 'react-icons/md';
// Import the admin route constants.
import { ADMIN_ROUTES } from '../../constants/routes';

// Texts, icons and options of the shop products page.
export const adminShopProductsText = {
  // Currency shown next to every amount.
  currency: 'SAR',
  // Header of the page.
  header: {
    title: 'Shop products',
    highlight: 'products',
    description: 'Products members can buy in the portal.',
    ordersLabel: 'Shop orders',
    ordersIcon: MdReceiptLong,
    ordersTo: ADMIN_ROUTES.SHOP_ORDERS,
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the products...',
  errorMessage: 'We could not load the products right now.',
  listLoadingLabel: 'Loading the product list...',
  listErrorMessage: 'We could not load the product list right now.',
  // Statistic tiles.
  stats: {
    label: 'Shop statistics',
    onSale: { label: 'Products on sale', icon: MdSell },
    low: { label: 'Low stock', icon: MdWarningAmber },
    out: { label: 'Out of stock', icon: MdInventory2 },
    hidden: { label: 'Hidden', icon: MdVisibilityOff },
    waiting: { label: 'Waiting approval', icon: MdHourglassTop },
    toPrepare: { label: 'Orders to prepare', icon: MdInventory },
    orders: { label: 'Orders, 30 days', icon: MdShoppingBag },
    sales: { label: 'Sales, 30 days', icon: MdPayments },
  },
  // Tabs of the page.
  tabs: {
    label: 'Shop sections',
    items: [
      { id: 'products', label: 'Products' },
      { id: 'categories', label: 'Categories', icon: MdCategory },
      { id: 'promo-codes', label: 'Promo codes', icon: MdLocalOffer },
    ],
  },
  // Filter chips; "status" is the value sent to the backend and is empty for the chip that shows everything.
  filters: [
    { id: 'all', label: 'All', status: '' },
    { id: 'on-sale', label: 'On sale', status: 'active' },
    { id: 'low', label: 'Low stock', status: 'low' },
    { id: 'out', label: 'Out of stock', status: 'out' },
    { id: 'hidden', label: 'Hidden', status: 'hidden' },
    { id: 'waiting', label: 'Waiting approval', status: 'waiting' },
  ],
  filtersLabel: 'Filter products',
  filterName: 'Status',
  search: { placeholder: 'Search name or SKU...', label: 'Search products' },
  categoryFilter: { name: 'Category', label: 'Filter products by category', allLabel: 'All categories', hiddenSuffix: '(hidden)' },
  add: { label: 'Add product', icon: MdAdd },
  // Table of products.
  table: {
    columns: [{ label: 'Image' }, { label: 'Product' }, { label: 'Category' }, { label: 'Price' }, { label: 'Stock' }, { label: 'Status' }, { label: 'Actions', align: 'right' }],
    caption: 'Shop products',
    editLabel: 'Edit',
    hideLabel: 'Hide product',
    showLabel: 'Show product',
    hideIcon: MdVisibility,
    showIcon: MdVisibilityOff,
    withdrawLabel: 'Withdraw request',
    withdrawIcon: MdUndo,
    deleteLabel: 'Delete product',
    deleteIcon: MdDeleteOutline,
    editIcon: MdEdit,
    emptyMessage: 'No products match your search.',
    pageSize: 8,
    paginationLabel: 'Product pages',
    summaryShowing: 'Showing',
    summaryOf: 'of',
    summarySuffix: 'products',
    imageFallbackIcon: MdImage,
  },
  // Labels and tones of the stock pill and the status pill.
  stock: {
    ok: { label: 'In stock', tone: 'success' },
    low: { label: 'Low stock', tone: 'warning' },
    out: { label: 'Out of stock', tone: 'muted' },
  },
  statuses: {
    onSale: { label: 'On sale', tone: 'success' },
    hidden: { label: 'Hidden', tone: 'muted' },
  },
  // Question of the delete step and the button that hides the product instead.
  deleteStep: {
    question: (product) => `Delete ${product.name}? Products that were never ordered are removed for good.`,
    confirm: 'Delete',
    hideInstead: 'Hide product instead',
  },
  // Product form: title, field labels, hints, limits and the messages of the checks.
  form: {
    addTitle: 'Add product',
    editTitle: 'Edit product',
    create: 'Add product',
    save: 'Save changes',
    fields: {
      name: 'Name',
      sku: 'SKU',
      category: 'Category',
      price: 'Price (SAR)',
      originalPrice: 'Original price (SAR)',
      priceNote: 'Price note',
      stock: 'Stock quantity',
      description: 'Description',
      active: 'On sale',
      photo: 'Photo',
    },
    categoryPlaceholder: 'Choose a category',
    suggestLabel: 'Suggest',
    suggestHint: 'Choose a category first.',
    suggestFailed: 'We could not suggest a code. Type one instead.',
    originalPriceHint: 'Optional. Shown struck through when it is higher than the price.',
    priceNoteHint: 'Optional short text under the name, for example "per 2 kg".',
    photoHint: 'JPEG, PNG or WebP, up to 5 MB.',
    photoAlt: 'Product photo preview',
    limits: { name: 120, sku: 40, priceNote: 40, description: 500, maxAmount: 100000, maxStock: 100000 },
    errors: {
      nameRequired: 'Enter the product name.',
      nameLong: 'The name may have at most 120 characters.',
      skuRequired: 'Enter the SKU.',
      skuLong: 'The SKU may have at most 40 characters.',
      categoryRequired: 'Choose a category.',
      priceInvalid: 'Enter the price as a number with at most two decimals.',
      priceTooLow: 'The price must be above 0.',
      priceTooHigh: 'The price may be at most 100000.',
      originalInvalid: 'Enter the original price as a number with at most two decimals.',
      originalTooLow: 'The original price must be higher than the price.',
      originalTooHigh: 'The original price may be at most 100000.',
      priceNoteLong: 'The price note may have at most 40 characters.',
      stockInvalid: 'Enter the stock as a whole number from 0 to 100000.',
      descriptionLong: 'The description may have at most 500 characters.',
    },
  },
  // Messages shown after actions.
  messages: {
    hidden: (product) => `${product.name} is hidden from the portal.`,
    shown: (product) => `${product.name} is on sale again.`,
    created: (product) => `${product.name} was added.`,
    sentForApproval: (product) => `${product.name} was sent to an admin. Members see it once it is approved.`,
    withdrawn: (product) => `The waiting request for ${product.name} was taken back.`,
    saved: (product) => `${product.name} was saved.`,
    deleted: (product) => `${product.name} was deleted.`,
    photoFailed: (sentence) => `The product was saved, but the photo could not be uploaded: ${sentence}`,
  },
};
