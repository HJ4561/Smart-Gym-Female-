// Import the star icon, the texts and the class merging helper.
import { MdStar } from 'react-icons/md';
import { trainersText } from '../../data/member/trainers';
import { cn } from '../../utils/cn';

// Gold star with a rating and, when it is known, the number of reviews; a rating of zero reads as a new entry.
export default function RatingBadge({ rating, reviews, className }) {
  // Show the word "New" when nobody has rated yet, otherwise the score with one decimal.
  const isNew = !Number.isFinite(rating) || rating === 0;
  // Render the star, the score and the optional review count.
  return (
    <span className={cn('inline-flex items-center gap-1 text-[11px]', className)}>
      <MdStar aria-hidden="true" className="size-3.5 text-gold" />
      <span className="font-bold">{isNew ? trainersText.card.newLabel : rating.toFixed(1)}</span>
      {reviews !== null && reviews !== undefined && <span className="text-muted">({reviews})</span>}
    </span>
  );
}
