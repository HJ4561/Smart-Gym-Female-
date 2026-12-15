// Import shared pieces.
import Button from '../ui/Button';
import StatusPill from '../member-shared/StatusPill';
// Import the texts and the class merging helper.
import { reviewsText } from '../../data/member/reviews';
import { cn } from '../../utils/cn';

// Review the member sent before: the stars, the comment, the approval state and a button to change it.
export default function MyReviewSummary({ review, onEdit }) {
  // Read the texts and the star icons.
  const { statuses, starLabel, starIcon: StarIcon, emptyStarIcon: EmptyStarIcon } = reviewsText;
  const { editLabel } = reviewsText.course;
  const status = statuses[review.status];

  // Render the stars with the state, the comment and the edit button.
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span role="img" aria-label={starLabel(review.rating)} className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((value) => {
            const Icon = review.rating >= value ? StarIcon : EmptyStarIcon;
            return <Icon key={value} aria-hidden="true" className={cn('size-5', review.rating >= value ? 'text-gold' : 'text-charcoal/30')} />;
          })}
        </span>
        <StatusPill tone={status.tone}>{status.label}</StatusPill>
      </div>
      {review.comment && <p className="text-[11px] leading-relaxed text-charcoal sm:text-xs">{review.comment}</p>}
      <Button type="button" variant="soft" size="sm" onClick={onEdit}>
        {editLabel}
      </Button>
    </div>
  );
}
