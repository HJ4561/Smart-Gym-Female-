// Import React helpers and form tooling.
import { useId } from 'react';
import { useController } from 'react-hook-form';
// Import shared pieces.
import Button from '../ui/Button';
import Textarea from '../ui/Textarea';
import FormAlert from '../ui/FormAlert';
// Import the hook, the texts and the class merging helper.
import { useReviewForm } from '../../hooks/useReviewForm';
import { reviewsText } from '../../data/member/reviews';
import { cn } from '../../utils/cn';

// Values of the five star buttons.
const STARS = [1, 2, 3, 4, 5];

// Review form shared by courses and coaches: a star choice, an optional comment and the message that follows the submission.
// After a success or an earlier review the form is replaced by the message, so a second review is not offered.
export default function ReviewForm({ submitReview, texts, initial, onSaved, onCancel }) {
  // Get the form, the handler and the result of the submission.
  const { form, onSubmit, submitting, status, message } = useReviewForm(submitReview, { initial, onSaved });
  const { register, formState, watch, control } = form;
  const { errors } = formState;
  // Connect the star buttons to the rating field.
  const { field: ratingField } = useController({ name: 'rating', control });
  // Unique identifiers that tie the messages to their fields.
  const baseId = useId();
  const { ratingLabel, starLabel, starIcon: StarIcon, emptyStarIcon: EmptyStarIcon, commentLabel, commentPlaceholder, commentLimit } = reviewsText;
  const commentLength = (watch('comment') ?? '').length;

  // Replace the form by its message once the review is stored or an earlier one exists.
  if (status === 'success' || status === 'info') {
    return <FormAlert status={status} message={message} />;
  }

  // Render the stars, the comment field, the submit button and the error line.
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2.5">
      <div role="radiogroup" aria-label={ratingLabel} aria-describedby={errors.rating ? `${baseId}-rating-error` : undefined} className="flex items-center gap-1">
        {STARS.map((value) => {
          const chosen = Number(ratingField.value) >= value;
          const Icon = chosen ? StarIcon : EmptyStarIcon;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={Number(ratingField.value) === value}
              aria-label={starLabel(value)}
              onClick={() => ratingField.onChange(String(value))}
              className="rounded-full p-0.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-gold motion-reduce:transition-none"
            >
              <Icon aria-hidden="true" className={cn('size-6', chosen ? 'text-gold' : 'text-charcoal/30')} />
            </button>
          );
        })}
      </div>
      {errors.rating && (
        <p id={`${baseId}-rating-error`} role="alert" className="text-[11px] font-medium text-red-600">
          {errors.rating.message}
        </p>
      )}
      <Textarea id={`${baseId}-comment`} label={commentLabel} optional placeholder={commentPlaceholder} error={errors.comment?.message} {...register('comment')} />
      <p className={cn('text-right text-[10px]', commentLength > commentLimit ? 'text-red-600' : 'text-muted')}>
        {commentLength}/{commentLimit}
      </p>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={submitting} className="flex-1">
          {submitting ? texts.submittingLabel : initial ? texts.updateLabel : texts.submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="light" size="sm" onClick={onCancel}>
            {reviewsText.cancelLabel}
          </Button>
        )}
      </div>
      <FormAlert status={status} message={message} />
    </form>
  );
}
