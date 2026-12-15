// Import React helpers.
import { useMemo } from 'react';
// Import the generic loader, the API call and the converters.
import { useApiResource } from './useApiResource';
import { getPublicTrainers } from '../api/publicTrainers.api';
import { hasCoachPhoto, toCoachModel } from '../utils/coachModel';

// Provide the coaches of a carousel: the verified coaches with a photo from the API, or the curated coaches when there are none or the request fails.
export function useCoaches(curatedCoaches) {
  // Load the verified coaches.
  const { data, loading } = useApiResource(getPublicTrainers);
  // Convert the coaches that have a photo once the answer has arrived.
  const liveCoaches = useMemo(
    () => (Array.isArray(data) ? data.filter(hasCoachPhoto).map(toCoachModel) : []),
    [data],
  );
  // The live list is used only when it holds at least one coach and the request has finished.
  const isLive = !loading && liveCoaches.length > 0;

  return {
    // An empty list is returned while loading so the page never flashes the curated coaches first.
    coaches: loading ? [] : isLive ? liveCoaches : curatedCoaches,
    // True while the request is running.
    loading,
    // True when the list comes from the API.
    isLive,
  };
}
