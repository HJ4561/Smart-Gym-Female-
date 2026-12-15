// Import the icons used by the finance page.
import { MdAccountBalanceWallet, MdDownload, MdCalendarToday, MdTrendingUp, MdCheckCircle, MdVerifiedUser, MdMilitaryTech, MdSearch, MdVisibility, MdMailOutline, MdPrint, MdFilterList } from 'react-icons/md';

// Texts, icons and options of the finance page.
export const adminFinanceText = {
  // Header of the page.
  header: {
    title: 'Revenue & payments',
    highlight: '& payments',
    description: 'Money received by card, STC Pay, top-ups and desk payments.',
    statementLabel: 'Statement',
    statementBusyLabel: 'Preparing',
    statementIcon: MdDownload,
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the finance report...',
  errorMessage: 'We could not load the finance report right now.',
  // Message shown by a card whose data could not be loaded while the rest of the page works.
  unavailableMessage: 'Not available right now.',
  // Report periods; the id is also the value that the backend expects.
  ranges: [
    { id: '1d', label: 'Today' },
    { id: '7d', label: '7 days' },
    { id: '30d', label: '30 days' },
    { id: '90d', label: '90 days' },
    { id: 'ytd', label: 'Year to date' },
  ],
  rangesLabel: 'Report period',
  periodPrefix: 'Report period:',
  periodIcon: MdCalendarToday,
  // Four summary tiles.
  stats: {
    label: 'Finance summary',
    received: { label: 'Received', icon: MdAccountBalanceWallet, captionMiddle: 'payments' },
    month: { label: 'This month', icon: MdTrendingUp, captionPrefix: 'Annual run rate' },
    review: { label: 'Payments to review', icon: MdCheckCircle, captionSuffix: '— refund or follow up in Shop Orders' },
    refunds: { label: 'Refunds', icon: MdVerifiedUser },
  },
  // Chart of the last twelve months.
  chart: {
    eyebrow: 'Last 12 months',
    title: 'Money received per month',
    totalLabel: 'Total',
    ariaPrefix: 'Money received per month',
  },
  // Sources of the money in the chosen period.
  sources: {
    title: 'Where the money comes from',
    byType: 'By type',
    byMethod: 'By payment method',
  },
  // Members who paid the most, counted over all time.
  top: {
    eyebrow: 'Top contributors',
    title: 'Top members by money paid (all time)',
    icon: MdMilitaryTech,
    idPrefix: 'ID #',
    footerPrefix: 'Top 5 paid in total',
    empty: 'No payments yet.',
  },
  // Table of transactions.
  table: {
    title: 'All transactions',
    countSuffix: 'transactions',
    search: { icon: MdSearch, placeholder: 'Search member, item, ID...', label: 'Search transactions' },
    typeControl: { name: 'Type', label: 'Filter transactions by type' },
    // Filters of the ledger that sit next to the search; the status values are the ones that the backend knows.
    filters: {
      toggleLabel: 'Filters',
      toggleIcon: MdFilterList,
      groupLabel: 'Transaction filters',
      statusLabel: 'Status',
      statusOptions: [{ value: '', label: 'Any status' }, { value: 'settled', label: 'Settled' }],
      fromLabel: 'From date',
      toLabel: 'To date',
      resetLabel: 'Reset filters',
    },
    // Labels of the types that the backend knows.
    typeLabels: { retail: 'Shop', locker_topup: 'Top-ups', trainer_session: 'Trainer sessions', course: 'Courses', renewal: 'Memberships', facility_addon: 'Add-ons' },
    allTypesLabel: 'All types',
    columns: [{ label: 'Transaction' }, { label: 'Member' }, { label: 'Description' }, { label: 'Amount' }, { label: 'Status' }, { label: 'Action', align: 'right' }],
    statuses: { settled: { label: 'Settled', tone: 'success' } },
    viewLabel: 'View transaction',
    viewIcon: MdVisibility,
    loadingLabel: 'Loading the transactions...',
    errorMessage: 'We could not load the transactions right now.',
    retryLabel: 'Try again',
    emptyMessage: 'No transactions match your search.',
    paginationLabel: 'Transaction pages',
    pagePrefix: 'Page',
  },
  // Drawer with the details of one transaction.
  detail: {
    title: 'Transaction details',
    closeLabel: 'Close',
    loadingLabel: 'Loading the details...',
    partialMessage: 'Some details could not be loaded right now.',
    retryLabel: 'Try again',
    settledNote: 'Payment processed successfully',
    sections: { customer: 'Customer', items: 'Line items', payment: 'Payment method', reference: 'Payment reference', invoice: 'Invoice' },
    columns: { subtotal: 'Subtotal', tax: 'VAT', total: 'Total' },
    taxWithRate: (rate) => `VAT (${rate}%)`,
    typePrefix: 'Type:',
    memberIdPrefix: '#',
    unknown: '–',
    printLabel: 'Print / save as PDF',
    printIcon: MdPrint,
    receiptLabel: 'Email receipt to member',
    receiptBusyLabel: 'Sending...',
    receiptIcon: MdMailOutline,
    statusIcon: MdCheckCircle,
  },
  // Messages shown after actions.
  messages: {
    statementError: 'The statement could not be downloaded. Please try again.',
  },
};
