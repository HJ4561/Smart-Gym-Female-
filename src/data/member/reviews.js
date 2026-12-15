// Import the icons of the star rating.
import { MdStar, MdStarBorder } from 'react-icons/md';

// Texts, icons and labels of the review form that the player and the coach profile share.
export const reviewsText = {
  // Card of the course review in the player.
  course: {
    title: 'Rate this course',
    description: 'Tell other members how this course worked for you.',
    submitLabel: 'Send review',
    updateLabel: 'Update review',
    submittingLabel: 'Sending...',
    yourReviewTitle: 'Your review',
    editLabel: 'Edit review',
    loadingLabel: 'Loading your review...',
  },
  // Card of the coach review on the coach profile page.
  trainer: {
    title: 'Rate this coach',
    description: 'Share how your sessions with this coach went.',
    submitLabel: 'Send review',
    updateLabel: 'Update review',
    submittingLabel: 'Sending...',
  },
  // What the member sees about the approval of their own review.
  statuses: {
    pending: { label: 'Waiting approval', tone: 'warning' },
    approved: { label: 'Published', tone: 'success' },
    rejected: { label: 'Not published', tone: 'danger' },
  },
  cancelLabel: 'Cancel',
  // Message after a review was stored.
  thanks: 'Thank you for your review.',
  // Message when the review could not be sent.
  errorMessage: 'We could not send your review. Please try again.',
  // Rating field: the group label, the label of one star button and the two star icons.
  ratingLabel: 'Rating',
  starLabel: (value) => `${value} ${value === 1 ? 'star' : 'stars'}`,
  starIcon: MdStar,
  emptyStarIcon: MdStarBorder,
  // Comment field.
  commentLabel: 'Comment',
  commentPlaceholder: 'Write a few words about your experience (optional)',
  commentLimit: 500,
};
