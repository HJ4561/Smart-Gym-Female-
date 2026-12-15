// Import the icons used by the dashboard.
import { MdMeetingRoom, MdBadge, MdAccountBalanceWallet, MdPlayCircleOutline, MdInfoOutline, MdSync, MdFileDownload, MdTune } from 'react-icons/md';

// Texts, icons and options of the executive dashboard.
export const adminDashboardText = {
  // Header of the page.
  header: {
    title: 'Executive Operations Dashboard',
    highlight: 'Dashboard',
    description: 'A live view of members, revenue and gym activity.',
    // Text of the pill that shows how many people are inside the gym; the number comes first.
    insideSuffix: 'inside now',
    // Link to the membership health report.
    insightsLabel: 'View insights',
  },
  // Message shown by a section whose data could not be loaded while the rest of the page works.
  unavailableMessage: 'Not available right now.',
  // Messages of the loading and error states.
  loadingLabel: 'Loading the dashboard...',
  errorMessage: 'We could not load the dashboard right now.',
  // Toolbar with the update time, the refresh button, the period switch and the export button.
  toolbar: {
    updatedPrefix: 'Updated',
    timeZoneLabel: 'Asia/Riyadh (AST)',
    refreshLabel: 'Refresh',
    refreshIcon: MdSync,
    periodLabel: 'Period',
    periods: ['7D', '30D', '90D', 'YTD'],
    exportLabel: 'Export events (CSV)',
    exportIcon: MdFileDownload,
    exportFileName: 'smartgym-audit-feed.csv',
    exportHeader: ['Time', 'Node', 'Event', 'Detail', 'Status'],
  },
  // Top row of four statistic tiles.
  topStats: {
    checkIns: { label: 'Check-ins', icon: MdMeetingRoom, unit: 'today', caption: 'Gate + desk check-ins' },
    members: { label: 'Active members', icon: MdBadge, unitSuffix: 'total', caption: 'expiring soon' },
    revenue: { label: 'Revenue', icon: MdAccountBalanceWallet, footerSuffix: 'payments' },
    content: { label: 'Content', icon: MdPlayCircleOutline, unit: 'pending', captionSuffix: 'live courses' },
  },
  // Second row of four summary tiles.
  summary: {
    label: 'Summary figures',
    revenue: { label: 'Revenue received', paymentsSuffix: 'payments' },
    memberships: { label: 'Active memberships', ratioLabel: 'Active ratio', expiringSuffix: 'expiring soon' },
    content: { label: 'Content pipeline', liveLabel: 'Live courses', pendingLabel: 'Pending', captionSuffix: 'awaiting editorial approval' },
    activity: { label: 'Member activity', workoutsLabel: 'Workouts (30D)', ordersLabel: 'Shop orders (30D)', captionSuffix: 'check-ins today' },
  },
  // Check-ins chart.
  chart: {
    eyebrow: 'Check-ins by hour',
    title: 'Today vs 30-day average',
    todayLabel: 'Today',
    averageLabel: 'Rolling average',
    tooltipSuffix: 'check-ins',
    axisHours: [0, 4, 8, 12, 16, 18, 20, 23],
    insightIcon: MdInfoOutline,
    insightPrefix: 'Busiest hour so far today',
    insightBadge: 'Today',
  },
  // Revenue breakdown card.
  revenue: {
    title: 'Where revenue comes from',
    emptyMessage: 'No revenue in this period.',
    averageLabel: 'Avg per paying member',
    annualLabel: 'Annual run rate',
  },
  // Busy zones row.
  zones: {
    eyebrow: 'Today',
    title: 'Busy zones',
    capacityLabel: 'capacity',
    levelLabels: { critical: 'Critical', elevated: 'Elevated', nominal: 'Nominal' },
    legend: [
      { level: 'critical', label: 'Critical (>85%)', dotClass: 'bg-brown' },
      { level: 'elevated', label: 'Elevated (60-84%)', dotClass: 'bg-gold' },
      { level: 'nominal', label: 'Nominal (<60%)', dotClass: 'bg-charcoal/40' },
    ],
    summarySuffix: 'zones',
    todaySuffix: 'today',
    emptyMessage: 'No zone activity yet today.',
  },
  // Recent events table.
  events: {
    eyebrow: 'Live operations audit',
    title: 'Recent platform events',
    badgeSuffix: 'events',
    columns: ['Time', 'Node', 'Event', 'Status'],
    emptyMessage: 'No platform events yet.',
  },
  // Facility load card.
  facility: {
    eyebrow: 'Facilities right now',
    title: 'Facility load',
    nodesSuffix: 'nodes',
    visitsSuffix: 'visits today',
    occupancyLabel: 'Aggregate occupancy',
    utilizationSuffix: 'utilization',
    visitsLabel: 'visits today',
    noAreas: 'No facility capacities are configured yet.',
    manageLabel: 'Manage facilities',
    manageIcon: MdTune,
  },
};
