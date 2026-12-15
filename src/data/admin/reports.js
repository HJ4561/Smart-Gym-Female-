// Import the icons used by the reports page.
import { MdSync, MdPayments, MdAccountBalance, MdBadge, MdSensorDoor, MdQrCodeScanner, MdSportsGymnastics, MdSchedule, MdDownload, MdDescription, MdCalendarToday, MdDeleteOutline } from 'react-icons/md';

// Texts, icons and options of the reports page.
export const adminReportsText = {
  // Header of the page.
  header: {
    title: 'SmartGym Reports',
    highlight: 'Reports',
    description: 'Download your data as CSV files.',
    refreshLabel: 'Refresh archive',
    refreshIcon: MdSync,
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the reports...',
  errorMessage: 'We could not load the reports right now.',
  // Period card.
  period: {
    label: 'Period',
    presets: [
      { id: 'month', label: 'This month' },
      { id: 'last-month', label: 'Last month' },
      { id: '30-days', label: 'Last 30 days' },
      { id: 'year', label: 'Year to date' },
      { id: 'custom', label: 'Custom' },
    ],
    presetsLabel: 'Report period',
    fromLabel: 'From',
    toLabel: 'To',
    applyLabel: 'Apply',
    icon: MdCalendarToday,
  },
  // Icons of the report templates by key; unknown keys use the document icon.
  templateIcons: { revenue: MdPayments, finance: MdAccountBalance, members: MdBadge, attendance: MdSensorDoor, machines: MdQrCodeScanner, trainers: MdSportsGymnastics },
  fallbackTemplateIcon: MdDescription,
  // Report cards.
  card: {
    lastRunPrefix: 'Last run:',
    neverRun: 'Not exported yet',
    lastRunIcon: MdSchedule,
    downloadLabel: 'Download CSV',
    preparingLabel: 'Preparing',
    downloadIcon: MdDownload,
  },
  // Archive of generated reports.
  history: {
    eyebrow: 'Generated reports',
    title: 'Recent exports & download history',
    fileIcon: MdDescription,
    columns: [{ label: 'Report' }, { label: 'Period' }, { label: 'Generated on' }, { label: 'Size' }, { label: 'Status' }, { label: 'Action', align: 'right' }],
    rowsSuffix: 'rows',
    sizeSuffix: 'KB',
    readyLabel: 'Ready',
    downloadLabel: 'Download',
    downloadIcon: MdDownload,
    deleteLabel: 'Delete',
    deleteIcon: MdDeleteOutline,
    confirmDeleteLabel: 'Confirm delete',
    keepLabel: 'Keep',
    emptyMessage: 'No report has been exported yet.',
  },
  // Messages shown after actions.
  messages: {
    periodApplied: 'The period is applied to every report.',
    invalidPeriod: 'The start date must not be later than the end date.',
    futurePeriod: 'The end date cannot be in the future.',
    missingPeriod: 'Choose both a start date and an end date.',
    twoYearLimit: 'Pick a range of two years or less.',
    downloaded: (name, rows) => `${name} was downloaded with ${rows} ${rows === 1 ? 'row' : 'rows'}.`,
    deleted: (name) => `${name} was deleted.`,
    error: 'The report could not be prepared. Please try again.',
  },
};
