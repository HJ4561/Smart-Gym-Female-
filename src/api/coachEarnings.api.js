// Import the HTTP helper and the model builder.
import { apiGet } from './httpClient';
import { buildCoachEarnings } from '../utils/buildCoachEarningsModel';

// Load the earnings of the signed-in coach: the last 30 days, all time and the totals per month.
export async function getCoachEarnings({ signal } = {}) {
  return buildCoachEarnings(await apiGet('/coach/earnings/', { signal }));
}
