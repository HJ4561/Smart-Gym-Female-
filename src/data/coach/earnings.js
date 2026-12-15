// Import the icons of the earnings tiles.
import { MdEventAvailable, MdPlayLesson, MdGroups, MdVideoLibrary } from 'react-icons/md';

// Texts, icons and options of the earnings page of the coach.
export const coachEarningsText = {
  header: { title: 'Earnings', highlight: 'Earnings', description: 'What members paid for your sessions, courses, classes and videos. Payouts are arranged with the gym.' },
  loadingLabel: 'Loading your earnings...',
  errorMessage: 'We could not load your earnings.',
  currency: 'SAR',
  // The four tiles of the last 30 days; key names the part of the earnings block.
  tiles: {
    label: 'Earnings of the last 30 days',
    caption: 'last 30 days',
    items: [
      { key: 'sessions', label: '1-on-1 sessions', icon: MdEventAvailable },
      { key: 'courses', label: 'Courses', icon: MdPlayLesson },
      { key: 'classes', label: 'Classes', icon: MdGroups },
      { key: 'videos', label: 'Machine videos', icon: MdVideoLibrary },
    ],
  },
  // The bar chart of the last six months.
  chart: { eyebrow: 'Earnings', title: 'Last 6 months', totalLabel: 'Six months', legend: [{ label: 'Earlier months', swatchClass: 'bg-gold' }, { label: 'Current month', swatchClass: 'bg-gold-dark' }], months: 6 },
  // The card with the earnings of all time.
  allTime: { title: 'All time', totalLabel: 'Total' },
};
