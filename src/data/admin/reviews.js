// Import the icons of the reviews page.
import { MdPerson, MdDeleteOutline, MdSchool, MdSportsGymnastics } from 'react-icons/md';

// Texts, icons and options of the reviews page of the admin console.
export const adminReviewsText = {
  // Title, the highlighted word and the description of the page.
  header: {
    title: 'Reviews',
    highlight: 'Reviews',
    description: 'Course and coach reviews of members. New reviews are approved in the Approvals queue; here you can remove a review that should not stay.',
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the reviews...',
  errorMessage: 'We could not load the reviews right now.',
  // Tabs of the two kinds of review; "id" is the type sent to the backend and "countKey" names its number in the answer.
  tabs: {
    label: 'Kinds of review',
    items: [
      { id: 'course', label: 'Courses', countKey: 'course', icon: MdSchool },
      { id: 'trainer', label: 'Coaches', countKey: 'trainer', icon: MdSportsGymnastics },
    ],
  },
  // Search field and filters.
  search: { label: 'Search reviews', placeholder: 'Search course, coach, member or comment…' },
  filters: {
    status: {
      label: 'Status',
      options: [
        { value: '', label: 'All statuses' },
        { value: 'approved', label: 'Approved' },
        { value: 'pending', label: 'Waiting' },
        { value: 'rejected', label: 'Rejected' },
      ],
    },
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
  },
  // Pill tones and labels of the review states.
  statuses: {
    approved: { label: 'Approved', tone: 'success' },
    pending: { label: 'Waiting', tone: 'warning' },
    rejected: { label: 'Rejected', tone: 'danger' },
  },
  // Texts of one review card.
  row: {
    listLabel: 'Reviews',
    personIcon: MdPerson,
    deleteLabel: 'Delete',
    deleteIcon: MdDeleteOutline,
    deleteAria: (about, member) => `Delete the review of ${about} by ${member}`,
    noComment: 'No comment.',
    ratingText: (value) => `${value} / 5`,
    unknownMember: 'Unknown member',
  },
  // Question before a review is deleted.
  deleteStep: {
    question: (review) =>
      review.status === 'pending'
        ? `Delete this review of ${review.about} by ${review.memberName}? It leaves the Approvals queue.`
        : `Delete this review of ${review.about} by ${review.memberName}? The rating of the ${review.type === 'trainer' ? 'coach' : 'course'} is calculated again.`,
    confirm: 'Delete',
  },
  // Messages shown after actions.
  messages: {
    deleted: 'The review was deleted.',
  },
  // Empty state, total line and pagination label.
  emptyMessage: 'No reviews match your filters.',
  total: (count) => `${count} ${count === 1 ? 'review' : 'reviews'}`,
  pagination: { label: 'Review pages' },
};
