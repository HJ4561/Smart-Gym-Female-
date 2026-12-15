// The real member score shown on the public pages: the average of approved coach and course reviews.
// null while it loads, when nobody has reviewed yet, or when the request fails — callers then hide the score.
import { useApiResource } from './useApiResource';
import { apiGet } from '../api/httpClient';

const fetchScore = ({ signal } = {}) =>
  apiGet('/public/live/', { signal }).then((live) => {
    const avg = Number(live?.avg_rating);
    const count = Number(live?.reviews_count) || 0;
    return avg > 0 && count > 0 ? { avg, count } : null;
  });

export function useLiveScore() {
  const { data } = useApiResource(fetchScore);
  return data || null;
}
