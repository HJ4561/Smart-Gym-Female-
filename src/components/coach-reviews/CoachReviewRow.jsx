// Import shared pieces and helpers.
import InitialsBadge from '../admin-shared/InitialsBadge';
import { coachReviewsText } from '../../data/coach/reviews';
import { formatDate } from '../../utils/formatDate';
import { cn } from '../../utils/cn';

// Format the day of a review moment; an unreadable value gives an empty text.
const formatDay = (value) => (/^\d{4}-\d{2}-\d{2}/.test(value) ? formatDate(value.slice(0, 10)) : '');

// One review as a card: a coloured edge by rating, the five stars with the score chip, the comment (or a muted "No comment"), and the member with initials and the date.
export default function CoachReviewRow({ review }) {
  // Read the texts and the icons of the row.
  const { row } = coachReviewsText;
  const { starIcon: StarIcon, dateIcon: DateIcon } = row;
  const date = formatDay(review.createdAt);
  // Good ratings are green, middle ones gold and low ones red.
  const tone = review.rating >= 4 ? row.tones.high : review.rating === 3 ? row.tones.mid : row.tones.low;

  // Render the card.
  return (
    <li className={cn('flex flex-col gap-2 rounded-2xl border-l-4 bg-white p-3 text-[11px] shadow-card transition-shadow duration-200 hover:shadow-card-hover', tone.edge)}>
      <div className="flex items-center justify-between gap-2">
        <span role="img" aria-label={row.starsLabel(review.rating)} className="flex items-center gap-0.5">
          {Array.from({ length: row.maxStars }, (_, index) => (
            <StarIcon key={index} aria-hidden="true" className={cn('size-4', index < review.rating ? 'text-gold' : 'text-charcoal/15')} />
          ))}
        </span>
        <span aria-hidden="true" className={cn('rounded-full px-2 py-0.5 text-[10.5px] font-extrabold', tone.chip)}>
          {review.rating}/{row.maxStars}
        </span>
      </div>
      <p className={cn('rounded-xl p-2.5', review.comment ? 'bg-alabaster/60 text-xs leading-relaxed' : 'bg-alabaster/40 italic text-muted')}>{review.comment || row.noComment}</p>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-muted">
        <span className="flex min-w-0 items-center gap-1.5">
          {review.member && <InitialsBadge name={review.member} className="size-6 text-[9px]" />}
          <span className="min-w-0 font-semibold text-charcoal">{review.member}</span>
        </span>
        {date && (
          <span className="inline-flex items-center gap-1">
            <DateIcon aria-hidden="true" className="size-3.5" />
            {date}
          </span>
        )}
      </div>
    </li>
  );
}
