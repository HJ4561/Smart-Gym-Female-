// Import React helper.
import { useMemo } from 'react';
// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getMemberFacilities } from '../api/memberFacilities.api';

// Load the identifiers of the facilities that can be added to a membership.
// The result is a Set; it is null while the list loads, when it cannot be loaded, or when it is empty, because then it is not known which facilities are bookable and none may be blocked.
export function useBookableFacilityIds() {
  const { data } = useApiResource(getMemberFacilities);
  return useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return null;
    const ids = data.map((item) => Number(item?.id)).filter(Number.isFinite);
    return ids.length > 0 ? new Set(ids) : null;
  }, [data]);
}
