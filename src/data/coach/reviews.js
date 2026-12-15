// Import the icons of the review tiles.
import { MdStarBorder, MdRateReview, MdStar, MdCalendarToday } from 'react-icons/md';

// Texts, icons and options of the reviews page of the coach.
export const coachReviewsText = {
  header: { title: 'Reviews', highlight: 'Reviews', description: 'What members say after training with you.' },
  loadingLabel: 'Loading your reviews...',
  emptyMessage: 'No reviews yet.',
  errorMessage: 'We could not load your reviews.',
  tiles: { label: 'Review figures', average: { label: 'Average', icon: MdStarBorder }, total: { label: 'Reviews', icon: MdRateReview } },
  row: { listLabel: 'Reviews', noComment: 'No comment', starsLabel: (rating) => `${rating} out of 5 stars`, starIcon: MdStar,
    dateIcon: MdCalendarToday,
    maxStars: 5,
    // Edge and score chip colours by rating band.
    tones: {
      high: { edge: 'border-emerald-500', chip: 'bg-emerald-50 text-emerald-700' },
      mid: { edge: 'border-gold', chip: 'bg-gold-soft text-gold-dark' },
      low: { edge: 'border-red-500', chip: 'bg-red-50 text-red-700' },
    },
  },
  search: { label: 'Search reviews', placeholder: 'Search reviews...' },
  // Filters of the list: the rating options send the number of stars, and the day range keeps the reviews written from the first day up to the last day.
  filters: {
    rating: {
      label: 'Rating',
      options: [
        { value: '', label: 'All ratings' },
        { value: '5', label: '5 stars' },
        { value: '4', label: '4 stars' },
        { value: '3', label: '3 stars' },
        { value: '2', label: '2 stars' },
        { value: '1', label: '1 star' },
      ],
    },
    groupLabel: 'Review dates',
    fromLabel: 'From',
    toLabel: 'To',
    orderError: 'The first day must not be after the last day.',
  },
  noMatchMessage: 'No reviews match your search or filters.',
  pagination: { pageSize: 10, label: 'Review pages', showing: 'Showing', of: 'of', suffix: 'reviews' },
};
