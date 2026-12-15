// Import the icons used by the shop page.
import { MdShoppingBag, MdArrowForward, MdAddShoppingCart, MdVerifiedUser, MdAdd, MdRemove, MdDelete, MdCheckCircle, MdLocalOffer, MdPayment, MdReceiptLong, MdRefresh } from 'react-icons/md';

// Currency of every amount of the shop; the site charges in Saudi riyals.
const CURRENCY = 'SAR';

// Texts, icons and options of the shop page, the cart, the checkout and the order list.
export const shopText = {
  // Currency code printed in front of every amount.
  currency: CURRENCY,
  // VAT rate used for the estimate before an order is placed; the backend calculates the real amount.
  vatRate: 0.15,
  // Header of the page.
  header: {
    title: 'SmartGym apothecary & gear',
    highlight: 'apothecary & gear',
    description: 'Supplements and gear, ready for pickup at the front desk.',
  },
  // Switch between the shop and the orders of the member.
  views: {
    groupLabel: 'Shop views',
    shop: 'Shop',
    orders: 'My orders',
  },
  // Summary card in the header.
  locker: {
    icon: MdShoppingBag,
    title: 'Locker pickup',
    itemSingular: 'item',
    itemPlural: 'items',
    emptyLabel: 'Your cart is empty',
    unavailableLabel: 'Cart unavailable',
    viewLabel: 'View cart',
    hideLabel: 'Hide cart',
    viewIcon: MdArrowForward,
  },
  // Label of the chip that shows every product.
  allProductsLabel: 'All products',
  categoryLabel: 'Product categories',
  categoryName: 'Category',
  // Featured filter, availability filter and sort order; the value of every option is the value that is sent to the backend (or an empty value for "not sent").
  featuredName: 'Show',
  featuredOptions: [
    { value: '', label: 'All products' },
    { value: 'featured', label: 'Featured only' },
  ],
  availabilityName: 'Availability',
  availabilityOptions: [
    { value: '', label: 'In stock' },
    { value: 'all', label: 'Include sold out' },
  ],
  sortName: 'Sort by',
  sortOptions: [
    { value: '', label: 'Default order' },
    { value: 'price', label: 'Price: low to high' },
    { value: '-price', label: 'Price: high to low' },
    { value: 'newest', label: 'Newest' },
    { value: 'popular', label: 'Most popular' },
  ],
  // Delay in milliseconds between the last key press in the search field and the request.
  searchDelayMs: 350,
  // Search field.
  searchPlaceholder: 'Search products...',
  searchLabel: 'Search products',
  // Product card.
  card: {
    addLabel: 'Add to cart',
    addIcon: MdAddShoppingCart,
    outOfStockLabel: 'Out of stock',
    inCartPrefix: 'In cart',
  },
  // Message when no product matches.
  emptyMessage: 'No products match your search.',
  // Cart panel.
  cart: {
    title: 'Your cart',
    emptyMessage: 'Add products to your cart to place an order.',
    unitSuffix: 'each',
    increaseIcon: MdAdd,
    decreaseIcon: MdRemove,
    removeIcon: MdDelete,
    increaseLabel: 'Increase quantity of',
    decreaseLabel: 'Decrease quantity of',
    removeLabel: 'Remove',
    clearLabel: 'Clear cart',
    loadError: 'We could not load your cart right now.',
    retryLabel: 'Try again',
    retryIcon: MdRefresh,
    actionError: 'We could not update your cart. Please try again.',
    reloadError: 'We could not refresh your cart. Please try again.',
  },
  // Promo code field of the cart.
  promo: {
    icon: MdLocalOffer,
    label: 'Promo code',
    placeholder: 'Enter code',
    applyLabel: 'Apply',
    applyingLabel: 'Applying...',
    removeLabel: 'Remove code',
    applied: (code, percent) => `${code} applied: ${percent}% off`,
    error: 'We could not check this promo code. Please try again.',
    unreadable: 'Promo code is no longer valid.',
  },
  // Pickup choice and the optional note of an order.
  pickup: {
    groupLabel: 'Pickup',
    locker: { id: 'locker', label: 'Locker pickup', hint: 'Collect your order from your locker.' },
    counter: { id: 'counter', label: 'Front desk pickup', hint: 'Collect your order at the front desk.' },
    notesLabel: 'Note (optional)',
    notesPlaceholder: 'Anything the team should know?',
    notesLimit: 200,
  },
  // Totals shown before an order is placed; they are estimates until the backend answers.
  totals: {
    subtotal: 'Subtotal',
    discount: 'Promo discount (estimate)',
    vat: 'VAT 15% (estimate)',
    total: 'Estimated total',
    estimateNote: 'The final amount is confirmed when you place the order.',
  },
  // Placing the order.
  order: {
    placeLabel: 'Place order',
    placingLabel: 'Placing order...',
    error: 'We could not place your order. Please try again.',
    unreadable: 'The order could not be read. Please check My orders.',
  },
  // Confirmation card shown after an order was placed.
  confirmation: {
    icon: MdCheckCircle,
    title: 'Order placed',
    numberLabel: 'Order number',
    itemsTitle: 'Items',
    subtotal: 'Subtotal',
    discount: 'Discount',
    vat: 'VAT',
    total: 'Total',
    pickupLabel: 'Pickup',
    reservedNote: 'Your items are reserved. Pay to confirm your order.',
    payLabel: 'Pay now',
    payIcon: MdPayment,
    ordersLabel: 'View my orders',
    ordersIcon: MdReceiptLong,
    continueLabel: 'Continue shopping',
  },
  // Orders of the member.
  orders: {
    groupLabel: 'Order status',
    filterName: 'Status',
    chips: [
      { id: 'all', label: 'All' },
      { id: 'pay', label: 'To pay' },
      { id: 'progress', label: 'In progress' },
      { id: 'done', label: 'Completed' },
      { id: 'closed', label: 'Cancelled' },
    ],
    pageSize: 6,
    emptyMessage: 'You have no orders yet.',
    loadingLabel: 'Loading your orders...',
    errorMessage: 'We could not load your orders right now.',
    itemsSuffix: 'items',
    itemSingular: 'item',
    detailsLabel: 'Details',
    hideDetailsLabel: 'Hide details',
    payLabel: 'Pay now',
    cancelLabel: 'Cancel order',
    confirmCancelLabel: 'Confirm cancel',
    keepLabel: 'Keep order',
    cancellingLabel: 'Cancelling...',
    collectAtDesk: 'Collect at the front desk',
    cancelledNotice: (number) => `Order ${number} was cancelled.`,
    cancelError: 'We could not cancel this order. Please try again.',
    paginationLabel: 'Order pages',
    previous: 'Previous',
    next: 'Next',
    pageOf: (page, count) => `Page ${page} of ${count}`,
    // Pickup text of an order: the locker when there is one, otherwise the front desk.
    pickup: {
      locker: (number) => `Locker ${number}`,
      counter: 'Front desk',
    },
    // Words and pill tones of the order statuses known to the backend.
    statuses: {
      pending: { label: 'Awaiting payment', tone: 'warning' },
      paid: { label: 'Paid', tone: 'success' },
      preparing: { label: 'Preparing', tone: 'neutral' },
      ready: { label: 'Ready for pickup', tone: 'success' },
      dispatched: { label: 'On its way', tone: 'neutral' },
      completed: { label: 'Collected', tone: 'muted' },
      cancelled: { label: 'Cancelled', tone: 'muted' },
      refunded: { label: 'Refunded', tone: 'muted' },
    },
  },
  // Detail block of one order.
  detail: {
    loadingLabel: 'Loading the order...',
    errorMessage: 'We could not load the order details.',
    retryLabel: 'Try again',
    lineText: (unit, quantity, total) => `${unit} × ${quantity} = ${total}`,
    subtotal: 'Subtotal',
    discount: 'Discount',
    promoPrefix: 'Promo code',
    vat: 'VAT',
    total: 'Total',
    notesLabel: 'Note',
    created: 'Placed',
    ready: 'Ready',
    completed: 'Collected',
  },
  // Banner at the bottom.
  service: {
    icon: MdVerifiedUser,
    title: 'Pickup service',
    text: 'Orders are prepared after payment and handed over in the locker you choose or at the front desk. You will be notified when your order is ready.',
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the shop...',
  errorMessage: 'We could not load the shop right now.',
  // Error texts of the data layer.
  errors: {
    orderNotFound: 'Order not found.',
  },
};
