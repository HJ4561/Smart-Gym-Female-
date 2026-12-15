// Import the icons used by the shop orders page.
import { MdDownload, MdSearch, MdCreditCard, MdLockClock, MdVisibility, MdPayments } from 'react-icons/md';

// Texts, icons and options of the shop orders page.
export const adminShopOrdersText = {
  // Header of the page.
  header: {
    title: 'Shop orders',
    highlight: 'orders',
    description: 'Prepare, hand over and refund paid shop orders.',
    exportLabel: 'Export Orders',
    exportIcon: MdDownload,
    exportFileName: 'smartgym-orders.csv',
    exportHeader: ['Order', 'Placed', 'Member', 'Email', 'Items', 'Total (SAR)', 'Paid with', 'Status'],
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the orders...',
  errorMessage: 'We could not load the orders right now.',
  // Status chips; "status" is the value sent to the backend and is empty for the chips that need no status.
  filters: [
    { id: 'open', label: 'To fulfil', status: 'open' },
    { id: 'ready', label: 'Ready', status: 'ready' },
    { id: 'pending', label: 'Awaiting payment', status: 'pending' },
    { id: 'completed', label: 'Collected', status: 'completed' },
    { id: 'refunded', label: 'Refunded', status: 'refunded' },
    { id: 'cancelled', label: 'Cancelled', status: 'cancelled' },
    { id: 'all', label: 'All', status: '' },
    { id: 'review', label: 'Payments to review', status: '' },
  ],
  filtersLabel: 'Filter orders by status',
  filterName: 'Status',
  search: { icon: MdSearch, placeholder: 'Search order number or member...', label: 'Search orders' },
  // Period filter; "days" is the number of days the period reaches back, 0 means today only and null means no limit.
  periods: [
    { value: 'today', label: 'Today', days: 0 },
    { value: '7d', label: 'Last 7 days', days: 7 },
    { value: '30d', label: 'Last 30 days', days: 30 },
    { value: 'all', label: 'All time', days: null },
  ],
  defaultPeriod: 'all',
  defaultFilter: 'open',
  periodFilter: { name: 'Period', label: 'Filter orders by period' },
  // Table of orders.
  table: {
    columns: [{ label: 'Order' }, { label: 'Member' }, { label: 'Pickup' }, { label: 'Items' }, { label: 'Total' }, { label: 'Paid with' }, { label: 'Status' }, { label: 'Actions', align: 'right' }],
    caption: 'Shop orders',
    notPaidLabel: 'Not paid',
    // Pickup place of an order: the locker number when there is one, otherwise the front desk.
    pickup: { locker: (number) => `Locker ${number}`, lockerWithoutNumber: 'Locker', counter: 'Front desk' },
    noValue: '--',
    items: (count) => (count === 1 ? '1 item' : `${count} items`),
    viewLabel: 'View order',
    viewIcon: MdVisibility,
    emptyMessage: 'No orders match your search.',
    pageSize: 6,
    paginationLabel: 'Order pages',
    previousLabel: 'Previous page',
    nextLabel: 'Next page',
  },
  // Footer summary below the table.
  summary: { showing: 'Showing', of: 'of', suffix: 'total orders', pendingSuffix: 'to fulfil' },
  // Labels of the main fulfilment button, selected by the status it moves the order to.
  actions: { preparing: 'Start preparing', ready: 'Mark ready', dispatched: 'Mark dispatched', completed: 'Mark collected' },
  // Payment methods; "locker" and "card" are the two kinds the page knows.
  payments: {
    card: { label: 'Card (Moyasar)', icon: MdCreditCard },
    locker: { label: 'Locker credit', icon: MdLockClock },
  },
  // Labels and tones of the status pills.
  statuses: {
    pending: { label: 'Awaiting payment', tone: 'warning' },
    paid: { label: 'To fulfil', tone: 'warning' },
    preparing: { label: 'Preparing', tone: 'warning' },
    ready: { label: 'Ready for pickup', tone: 'neutral' },
    dispatched: { label: 'Dispatched', tone: 'neutral' },
    completed: { label: 'Collected', tone: 'success' },
    refunded: { label: 'Refunded', tone: 'danger' },
    cancelled: { label: 'Cancelled', tone: 'muted' },
  },
  // Detail panel of one order.
  detail: {
    regionLabel: (number) => `Details of order ${number}`,
    loadingLabel: 'Loading the order...',
    errorMessage: 'We could not load the order details.',
    items: { title: 'Items', each: 'each', quantity: (count) => `× ${count}`, emptyMessage: 'No items were found for this order.' },
    totals: { subtotal: 'Subtotal', discount: 'Discount', discountWithCode: (code) => `Discount (${code})`, tax: 'VAT', total: 'Total' },
    facts: { delivery: 'Delivery', locker: 'Locker', facility: 'Pickup facility', notes: 'Notes', created: 'Created', ready: 'Ready', completed: 'Collected' },
    deliveryMethods: { counter: 'Front desk counter', locker: 'Locker' },
    cancelLabel: 'Cancel order',
    refundLabel: 'Refund',
    closeLabel: 'Close',
    cancelStep: { question: (number) => `Cancel order ${number}?`, confirm: 'Yes, cancel order', back: 'Keep order' },
  },
  // Refund form of an order and of a payment in review.
  refund: {
    title: 'Refund',
    reason: 'Reason',
    reasonHint: 'Optional. Up to 200 characters.',
    restock: 'Put the items back in stock',
    submit: 'Refund',
    cancel: 'Cancel',
    working: 'Refunding...',
    reasonLong: 'The reason may have at most 200 characters.',
    limit: 200,
  },
  // Payments that were taken but not delivered.
  review: {
    icon: MdPayments,
    note: 'Money was taken but nothing was delivered. Refund the payment or check it in Moyasar.',
    emptyMessage: 'No payments are waiting for review.',
    listLabel: 'Payments to review',
    refundLabel: 'Refund',
    failure: (reason) => `Failure: ${reason}`,
    paidAt: (moment) => `Paid ${moment}`,
  },
  // Messages shown after actions.
  messages: {
    status: (order, label) => `Order ${order.number} is now ${label}.`,
    cancelled: (order) => `Order ${order.number} was cancelled.`,
    refundedToLocker: (order) => `Order ${order.number} was refunded to locker credit.`,
    refundedToCard: (order) => `Order ${order.number} was refunded to the card.`,
    paymentRefunded: 'Payment refunded.',
  },
};
