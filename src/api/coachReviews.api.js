// Import the HTTP helper and the model builder.
import { apiGet } from './httpClient';
import { buildCoachReviews } from '../utils/buildCoachReviewsModel';

// Load the average rating, the number of reviews and the reviews of the signed-in coach.
// The backend narrows the reviews: "q" searches the comment and the member, "rating" is the number of stars from 1 to 5, and "from" and "to" are days.
export async function getCoachReviews({ q = '', rating = '', from = '', to = '', signal } = {}) {
  return buildCoachReviews(await apiGet('/coach/reviews/', { query: { q: q.trim(), rating, from, to }, signal }));
}
