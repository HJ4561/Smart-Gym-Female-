// Import zod for declarative form validation.
import { z } from 'zod';
import { t as tr } from '../i18n/translate';

// Longest comment a member can attach to a review.
export const REVIEW_COMMENT_LIMIT = 500;

// Validation rules of the review form that courses and coaches share.
export const reviewSchema = z.object({
  // The rating is one of the star values, kept as text because it comes from a button group.
  rating: z.enum(['1', '2', '3', '4', '5'], { error: tr('Choose a rating from 1 to 5.') }),
  // The comment is optional and limited in length after the surrounding spaces are removed.
  comment: z.string().trim().max(REVIEW_COMMENT_LIMIT, tr('Keep your comment under 500 characters.')).optional(),
});
